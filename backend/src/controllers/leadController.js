const contactRepo = require('../repositories/contactRepo');
const supabase = require('../utils/supabase');
const { normalizePhoneNumber } = require('../utils/phone');

/**
 * POST /api/leads or /api/v2/leads
 * Public Lead Ingestion Endpoint from Website Form
 * Captures name, phone, city, machine product of interest, and message
 * Automatically creates/updates contact in CRM with group "Website Leads" and tag "Website"
 */
async function captureWebsiteLead(req, res) {
  try {
    const {
      name,
      phone,
      city,
      product_interest,
      machine_model,
      message,
      source = 'website',
      org_id: customOrgId
    } = req.body;

    // Validate phone number
    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const normalizedPhone = normalizePhoneNumber(phone);
    if (!normalizedPhone || normalizedPhone.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
    }

    // Determine target org_id
    let orgId = customOrgId;
    if (!orgId) {
      const targetSlug = process.env.ORG_SLUG || 'panda-infotech';
      let { data: org } = await supabase
        .from('organizations')
        .select('id')
        .eq('slug', targetSlug)
        .maybeSingle();

      // Fallback if specific slug not found
      if (!org) {
        const fallback = await supabase
          .from('organizations')
          .select('id')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        org = fallback.data;
      }

      if (!org) {
        return res.status(500).json({ error: 'No active organization configured in CRM' });
      }
      orgId = org.id;
    }

    // Ensure "Website Leads" group exists
    let websiteGroup = null;
    try {
      const groups = await contactRepo.getGroups(orgId);
      websiteGroup = groups.find(g => (g.name || '').toLowerCase() === 'website leads');
      if (!websiteGroup) {
        websiteGroup = await contactRepo.createGroup({
          org_id: orgId,
          name: 'Website Leads',
          vertical: 'Panda Machines Website Inquiries'
        });
      }
    } catch (groupErr) {
      console.warn('[leadController] Note: group resolution warning:', groupErr.message);
    }

    const selectedProduct = product_interest || machine_model || 'General Machine Inquiry';
    const timestamp = new Date().toISOString();

    // Check if contact already exists with this phone number
    const { data: existingContact } = await supabase
      .from('contacts')
      .select('*')
      .eq('org_id', orgId)
      .eq('phone', normalizedPhone)
      .maybeSingle();

    let savedContact;

    if (existingContact) {
      // Update existing contact
      const existingTags = Array.isArray(existingContact.tags) ? existingContact.tags : [];
      const updatedTags = Array.from(new Set([...existingTags, 'Website', 'Lead']));

      const existingMeta = existingContact.metadata && typeof existingContact.metadata === 'object'
        ? existingContact.metadata
        : {};

      const previousInquiries = Array.isArray(existingMeta.inquiries) ? existingMeta.inquiries : [];
      previousInquiries.unshift({
        product: selectedProduct,
        city: city || null,
        message: message || null,
        source: source || 'website',
        received_at: timestamp
      });

      const updatedMeta = {
        ...existingMeta,
        city: city || existingMeta.city || null,
        product_interest: selectedProduct,
        last_inquiry_at: timestamp,
        inquiries: previousInquiries
      };

      savedContact = await contactRepo.updateContact(orgId, existingContact.id, {
        name: name || existingContact.name || 'Website Visitor',
        group_id: existingContact.group_id || websiteGroup?.id || null,
        tags: updatedTags,
        metadata: updatedMeta
      });
    } else {
      // Create new contact
      savedContact = await contactRepo.createContact({
        org_id: orgId,
        group_id: websiteGroup?.id || null,
        name: name || 'Website Visitor',
        phone: normalizedPhone,
        tags: ['Website', 'Lead'],
        metadata: {
          city: city || null,
          product_interest: selectedProduct,
          source: source || 'website',
          first_inquiry_at: timestamp,
          last_inquiry_at: timestamp,
          inquiries: [{
            product: selectedProduct,
            city: city || null,
            message: message || null,
            source: source || 'website',
            received_at: timestamp
          }]
        }
      });
    }

    // Emit real-time Socket.io event to CRM dashboard agents
    try {
      const io = req.app.get('io');
      if (io && orgId) {
        io.to(orgId).emit('lead:new', {
          contact_id: savedContact?.id,
          name: name || 'Website Visitor',
          phone: normalizedPhone,
          city,
          product_interest: selectedProduct,
          source: 'website',
          timestamp
        });
      }
    } catch (socketErr) {
      // Don't fail the request if socket fails
    }

    return res.status(200).json({
      success: true,
      message: 'Thank you! Your inquiry has been received. Our sales engineer will get in touch shortly.',
      lead: {
        id: savedContact?.id,
        name: savedContact?.name,
        phone: savedContact?.phone,
        product_interest: selectedProduct,
        city: city || null
      }
    });

  } catch (err) {
    console.error('[leadController:captureWebsiteLead error]', err);
    return res.status(500).json({
      error: 'Unable to submit your inquiry at this moment. Please try calling directly or WhatsApp us.'
    });
  }
}

module.exports = {
  captureWebsiteLead
};

