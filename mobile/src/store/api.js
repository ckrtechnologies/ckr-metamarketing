import Config from 'react-native-config';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { clearToken, getToken, setToken } from '../utils/storage';
import { clearSession, setCredentials } from '../features/auth/slice';

const API_BASE_URL = Config.API_BASE_URL || 'https://metacrm-api.ckrtechnologies.in/api';

export function getApiOrigin() {
  return API_BASE_URL.replace(/\/api\/?$/, '');
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: async headers => {
    const token = await getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const api = createApi({
  reducerPath: 'api',
  baseQuery: rawBaseQuery,
  tagTypes: ['Auth', 'Dashboard', 'Chat', 'Campaigns', 'Contacts', 'Groups', 'Templates', 'Media', 'Waba'],
  endpoints: builder => ({
    // ── Auth ──────────────────────────────────────────────────────
    login: builder.mutation({
      query: body => ({ url: '/auth/login', method: 'POST', body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.token) {
            await setToken(data.token);
            dispatch(setCredentials({ user: data.user, org: data.org }));
          }
        } catch {
          // Handled by caller
        }
      },
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['Auth'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.user) {
            dispatch(setCredentials({ user: data.user, org: data.org }));
          }
        } catch {
          await clearToken();
          dispatch(clearSession());
        }
      },
    }),
    inviteMember: builder.mutation({
      query: body => ({ url: '/auth/invite', method: 'POST', body }),
    }),
    registerFcmToken: builder.mutation({
      query: body => ({ url: '/auth/fcm-token', method: 'POST', body }),
    }),
    unregisterFcmToken: builder.mutation({
      query: body => ({ url: '/auth/fcm-token', method: 'DELETE', body }),
    }),

    // ── Analytics (Dashboard & Reports) ───────────────────────────
    getAnalyticsAll: builder.query({
      query: (days = 7) => `/v2/analytics/all?days=${days}`,
      providesTags: ['Dashboard', 'Campaigns'],
    }),

    // ── Chat ──────────────────────────────────────────────────────
    getUnreadCount: builder.query({
      query: () => '/v2/chat/unread',
      providesTags: ['Chat'],
    }),
    listConversations: builder.query({
      query: ({ status = '', search = '', limit = 50, offset = 0 } = {}) => {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (search) params.set('search', search);
        params.set('limit', String(limit));
        params.set('offset', String(offset));
        return `/v2/chat/conversations?${params.toString()}`;
      },
      providesTags: ['Chat'],
    }),
    getConversation: builder.query({
      query: id => `/v2/chat/conversations/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Chat', id }, 'Chat'],
    }),
    startConversation: builder.mutation({
      query: body => ({ url: '/v2/chat/start', method: 'POST', body }),
      invalidatesTags: ['Chat'],
    }),
    sendReply: builder.mutation({
      query: ({ id, text }) => ({
        url: `/v2/chat/conversations/${id}/send`,
        method: 'POST',
        body: { text, type: 'text' },
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Chat', id }, 'Chat'],
    }),
    sendTemplateInChat: builder.mutation({
      query: ({ id, template_name, template_lang = 'en', variables = {} }) => ({
        url: `/v2/chat/conversations/${id}/send-template`,
        method: 'POST',
        body: { template_name, template_lang, variables },
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Chat', id }, 'Chat'],
    }),
    closeConversation: builder.mutation({
      query: id => ({ url: `/v2/chat/conversations/${id}/close`, method: 'POST' }),
      invalidatesTags: (_res, _err, id) => [{ type: 'Chat', id }, 'Chat'],
    }),
    deleteConversation: builder.mutation({
      query: id => ({ url: `/v2/chat/conversations/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Chat'],
    }),
    deleteMessage: builder.mutation({
      query: messageId => ({ url: `/v2/chat/messages/${messageId}`, method: 'DELETE' }),
      invalidatesTags: ['Chat'],
    }),

    // ── Contacts & Groups ─────────────────────────────────────────
    listGroups: builder.query({
      query: () => '/v2/contacts/groups',
      providesTags: ['Groups'],
    }),
    createGroup: builder.mutation({
      query: body => ({ url: '/v2/contacts/groups', method: 'POST', body }),
      invalidatesTags: ['Groups'],
    }),
    deleteGroup: builder.mutation({
      query: id => ({ url: `/v2/contacts/groups/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Groups', 'Contacts'],
    }),
    listTags: builder.query({
      query: () => '/v2/contacts/tags',
      providesTags: ['Contacts'],
    }),
    listContacts: builder.query({
      query: ({ group_id = '', search = '', status = '', tag = '', limit = 100, offset = 0 } = {}) => {
        const params = new URLSearchParams();
        if (group_id) params.set('group_id', group_id);
        if (search) params.set('search', search);
        if (status) params.set('status', status);
        if (tag) params.set('tag', tag);
        params.set('limit', String(limit));
        params.set('offset', String(offset));
        return `/v2/contacts?${params.toString()}`;
      },
      providesTags: ['Contacts'],
    }),
    createContact: builder.mutation({
      query: body => ({ url: '/v2/contacts', method: 'POST', body }),
      invalidatesTags: ['Contacts', 'Dashboard'],
    }),
    updateContact: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/v2/contacts/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Contacts'],
    }),
    deleteContact: builder.mutation({
      query: id => ({ url: `/v2/contacts/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Contacts', 'Dashboard'],
    }),
    bulkDeleteContacts: builder.mutation({
      query: ids => ({ url: '/v2/contacts/bulk-delete', method: 'POST', body: { ids } }),
      invalidatesTags: ['Contacts', 'Dashboard'],
    }),
    bulkUpdateGroup: builder.mutation({
      query: ({ ids, group_id }) => ({
        url: '/v2/contacts/bulk-group',
        method: 'POST',
        body: { ids, group_id },
      }),
      invalidatesTags: ['Contacts'],
    }),
    bulkUpdateStatus: builder.mutation({
      query: ({ ids, opted_out }) => ({
        url: '/v2/contacts/bulk-status',
        method: 'POST',
        body: { ids, opted_out },
      }),
      invalidatesTags: ['Contacts'],
    }),
    importCsvContacts: builder.mutation({
      query: formData => ({ url: '/v2/contacts/import-csv', method: 'POST', body: formData }),
      invalidatesTags: ['Contacts', 'Dashboard'],
    }),

    // ── Campaigns ─────────────────────────────────────────────────
    listCampaigns: builder.query({
      query: ({ status = '', limit = 50, offset = 0 } = {}) => {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        params.set('limit', String(limit));
        params.set('offset', String(offset));
        return `/v2/campaigns?${params.toString()}`;
      },
      providesTags: ['Campaigns'],
    }),
    createCampaign: builder.mutation({
      query: body => ({ url: '/v2/campaigns', method: 'POST', body }),
      invalidatesTags: ['Campaigns', 'Dashboard'],
    }),
    launchCampaign: builder.mutation({
      query: id => ({ url: `/v2/campaigns/${id}/launch`, method: 'POST' }),
      invalidatesTags: ['Campaigns', 'Dashboard'],
    }),
    pauseCampaign: builder.mutation({
      query: id => ({ url: `/v2/campaigns/${id}/pause`, method: 'POST' }),
      invalidatesTags: ['Campaigns', 'Dashboard'],
    }),
    deleteCampaign: builder.mutation({
      query: id => ({ url: `/v2/campaigns/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Campaigns', 'Dashboard'],
    }),
    getCampaignReport: builder.query({
      query: id => `/v2/campaigns/${id}/report`,
      providesTags: (_res, _err, id) => [{ type: 'Campaigns', id }],
    }),

    // ── WABA & Templates ──────────────────────────────────────────
    listWabaAccounts: builder.query({
      query: () => '/v2/waba',
      providesTags: ['Waba'],
    }),
    getActiveWaba: builder.query({
      query: () => '/v2/waba/active',
      providesTags: ['Waba'],
    }),
    connectWaba: builder.mutation({
      query: body => ({ url: '/v2/waba/connect', method: 'POST', body }),
      invalidatesTags: ['Waba', 'Templates'],
    }),
    updateWaba: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/v2/waba/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Waba'],
    }),
    activateWaba: builder.mutation({
      query: id => ({ url: `/v2/waba/${id}/activate`, method: 'POST' }),
      invalidatesTags: ['Waba', 'Templates'],
    }),
    deleteWaba: builder.mutation({
      query: id => ({ url: `/v2/waba/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Waba'],
    }),
    listTemplates: builder.query({
      query: wabaId => `/v2/waba/${wabaId}/templates`,
      providesTags: ['Templates'],
    }),
    createTemplate: builder.mutation({
      query: ({ wabaId, ...body }) => ({
        url: `/v2/waba/${wabaId}/templates`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Templates'],
    }),
    deleteTemplate: builder.mutation({
      query: ({ wabaId, name }) => ({
        url: `/v2/waba/${wabaId}/templates/${encodeURIComponent(name)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Templates'],
    }),

    // ── Media / Documents ─────────────────────────────────────────
    listMedia: builder.query({
      query: () => '/v2/media',
      providesTags: ['Media'],
    }),
    uploadMedia: builder.mutation({
      query: formData => ({ url: '/v2/media', method: 'POST', body: formData }),
      invalidatesTags: ['Media'],
    }),
    deleteMedia: builder.mutation({
      query: filename => ({ url: `/v2/media/${encodeURIComponent(filename)}`, method: 'DELETE' }),
      invalidatesTags: ['Media'],
    }),
  }),
});

export const {
  useLoginMutation,
  useLazyGetMeQuery,
  useInviteMemberMutation,
  useRegisterFcmTokenMutation,
  useUnregisterFcmTokenMutation,
  useGetAnalyticsAllQuery,
  useGetUnreadCountQuery,
  useListConversationsQuery,
  useGetConversationQuery,
  useStartConversationMutation,
  useSendReplyMutation,
  useSendTemplateInChatMutation,
  useCloseConversationMutation,
  useDeleteConversationMutation,
  useDeleteMessageMutation,
  useListGroupsQuery,
  useCreateGroupMutation,
  useDeleteGroupMutation,
  useListTagsQuery,
  useListContactsQuery,
  useCreateContactMutation,
  useUpdateContactMutation,
  useDeleteContactMutation,
  useBulkDeleteContactsMutation,
  useBulkUpdateGroupMutation,
  useBulkUpdateStatusMutation,
  useImportCsvContactsMutation,
  useListCampaignsQuery,
  useCreateCampaignMutation,
  useLaunchCampaignMutation,
  usePauseCampaignMutation,
  useDeleteCampaignMutation,
  useGetCampaignReportQuery,
  useListWabaAccountsQuery,
  useGetActiveWabaQuery,
  useConnectWabaMutation,
  useUpdateWabaMutation,
  useActivateWabaMutation,
  useDeleteWabaMutation,
  useListTemplatesQuery,
  useCreateTemplateMutation,
  useDeleteTemplateMutation,
  useListMediaQuery,
  useUploadMediaMutation,
  useDeleteMediaMutation,
} = api;
