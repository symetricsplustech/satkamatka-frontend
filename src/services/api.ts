import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {Platform, NativeModules} from 'react-native';

const RENDER_URL = 'https://satkamatka-backend.onrender.com/api';

function getApiHost(): string {
  const scriptURL = NativeModules.SourceCode?.scriptURL as string | undefined;
  if (scriptURL) {
    try {
      const hostname = new URL(scriptURL).hostname;
      if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return hostname;
      }
    } catch {}
  }
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
}

const HOST: string = getApiHost();
const isDev = HOST === 'localhost' || HOST === '10.0.2.2' || HOST === '127.0.0.1';
const BASE_URL = isDev ? `http://${HOST}:3000/api` : RENDER_URL;

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, {getState}) => {
      const rootState = getState() as {auth?: {token?: string | null}};
      const token = rootState.auth?.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User', 'Game', 'Bid', 'Wallet', 'Result', 'DPBoss'],
  endpoints: builder => ({
    // Auth
    login: builder.mutation({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: userData => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    verifyMPIN: builder.mutation({
      query: data => ({
        url: '/auth/verify-mpin',
        method: 'POST',
        body: data,
      }),
    }),
    getProfile: builder.query({
      query: () => '/auth/profile',
      providesTags: ['User'],
    }),

    // Games
    getGames: builder.query({
      query: () => '/games',
      providesTags: ['Game'],
    }),
    getGame: builder.query({
      query: id => `/games/${id}`,
      providesTags: (result, error, id) => [{type: 'Game', id}],
    }),

    // Bids
    placeBid: builder.mutation({
      query: bidData => ({
        url: '/bids',
        method: 'POST',
        body: bidData,
      }),
      invalidatesTags: ['Bid', 'Wallet'],
    }),
    getMyBids: builder.query({
      query: () => '/bids/my-bids',
      providesTags: ['Bid'],
    }),
    getStarlineBids: builder.query({
      query: () => '/bids/starline',
      providesTags: ['Bid'],
    }),
    getJackpotBids: builder.query({
      query: () => '/bids/jackpot',
      providesTags: ['Bid'],
    }),

    // Wallet
    getBalance: builder.query({
      query: () => '/wallet/balance',
      providesTags: ['Wallet'],
    }),
    addFunds: builder.mutation({
      query: fundData => ({
        url: '/wallet/add-funds',
        method: 'POST',
        body: fundData,
      }),
      invalidatesTags: ['Wallet'],
    }),
    withdrawFunds: builder.mutation({
      query: withdrawData => ({
        url: '/wallet/withdraw',
        method: 'POST',
        body: withdrawData,
      }),
      invalidatesTags: ['Wallet'],
    }),
    getTransactions: builder.query({
      query: () => '/wallet/transactions',
      providesTags: ['Wallet'],
    }),
    addBankDetails: builder.mutation({
      query: bankData => ({
        url: '/wallet/bank-details',
        method: 'POST',
        body: bankData,
      }),
      invalidatesTags: ['Wallet'],
    }),
    getFundRequests: builder.query({
      query: () => '/wallet/fund-requests',
      providesTags: ['Wallet'],
    }),
    updateFundRequest: builder.mutation({
      query: ({id, status}) => ({
        url: `/wallet/fund-requests/${id}`,
        method: 'PUT',
        body: {status},
      }),
      invalidatesTags: ['Wallet'],
    }),

    // Results
    getLatestResults: builder.query({
      query: () => '/results/latest',
      providesTags: ['Result'],
    }),
    getJodiChart: builder.query({
      query: market => `/results/jodi/${market}`,
      providesTags: ['Result'],
    }),
    getPanelChart: builder.query({
      query: market => `/results/panel/${market}`,
      providesTags: ['Result'],
    }),

    // DPBoss
    getDPBossResults: builder.query({
      query: () => '/dpboss',
      providesTags: ['DPBoss'],
    }),
    getDPBossMarkets: builder.query({
      query: () => '/dpboss/markets',
      providesTags: ['DPBoss'],
    }),
    getDPBossLive: builder.query({
      query: () => '/dpboss/live/all',
      providesTags: ['DPBoss'],
    }),
    getDPBossMarket: builder.query({
      query: slug => `/dpboss/${slug}`,
      providesTags: (result, error, slug) => [{type: 'DPBoss', id: slug}],
    }),
    refreshDPBoss: builder.mutation({
      query: () => ({
        url: '/dpboss/refresh',
        method: 'POST',
      }),
      invalidatesTags: ['DPBoss'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useVerifyMPINMutation,
  useGetProfileQuery,
  useGetGamesQuery,
  useGetGameQuery,
  usePlaceBidMutation,
  useGetMyBidsQuery,
  useGetStarlineBidsQuery,
  useGetJackpotBidsQuery,
  useGetBalanceQuery,
  useAddFundsMutation,
  useWithdrawFundsMutation,
  useGetTransactionsQuery,
  useAddBankDetailsMutation,
  useGetFundRequestsQuery,
  useUpdateFundRequestMutation,
  useGetLatestResultsQuery,
  useGetJodiChartQuery,
  useGetPanelChartQuery,
  useGetDPBossResultsQuery,
  useGetDPBossMarketsQuery,
  useGetDPBossLiveQuery,
  useGetDPBossMarketQuery,
  useRefreshDPBossMutation,
} = api;
