import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { Series, SeriesListParams, SeriesListResponse } from '../types'

export type SeriesUpdate = { id: string } & Partial<Omit<Series, 'id'>>;

export const api = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
    tagTypes: ['Series'],
    endpoints: (build) => ({
        getSeries: build.query<SeriesListResponse, SeriesListParams>({
            query: (params) => ({ url: 'admin/series', params }),
            // One tag per series + a LIST tag shared by every list (any sort, page or filter).
            providesTags: (result) => [
                ...(result?.items ?? []).map(({ id }) => ({ type: 'Series' as const, id })),
                { type: 'Series' as const, id: 'LIST' },
            ],
        }),

        getSeriesById: build.query<Series, string>({
            query: (id) => `admin/series/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Series', id }],
        }),

        updateSeries: build.mutation<Series, SeriesUpdate>({
            query: ({ id, ...changes }) => ({
                url: `admin/series/${id}`,
                method: 'PATCH',
                body: changes,
            }),
            // Refetches this series and every list.
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Series', id },
                { type: 'Series', id: 'LIST' },
            ],
        }),
    }),
})

export const { useGetSeriesQuery, useGetSeriesByIdQuery, useUpdateSeriesMutation } = api;
