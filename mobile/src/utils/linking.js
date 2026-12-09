import { Alert, Linking } from 'react-native';

export async function openPhoneCall(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  if (!cleaned) {
    Alert.alert('No Phone Number', 'This contact does not have a valid phone number.');
    return;
  }
  const url = `tel:${cleaned}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Unable to Call', 'Could not open the phone dialer on this device.');
  }
}

export async function openWhatsAppApp(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) {
    Alert.alert('No Phone Number', 'This contact does not have a valid phone number.');
    return;
  }
  const url = `https://wa.me/${digits}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Unable to Open', 'Could not open WhatsApp on this device.');
  }
}
