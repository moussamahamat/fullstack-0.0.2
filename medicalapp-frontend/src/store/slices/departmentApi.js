import { createApi } from '@reduxjs/toolkit/query/react';
import { makeAuthorizedBaseQueryWithReauth, API_BASE } from '../baseQuery';

export const departmentApi = createApi({
  reducerPath: 'departmentApi',
  baseQuery: makeAuthorizedBaseQueryWithReauth(API_BASE),
  // Reduce backend pressure and unnecessary refetches
  refetchOnFocus: false,
  refetchOnReconnect: true,
  refetchOnMountOrArgChange: false,
  keepUnusedDataFor: 300,
  tagTypes: ['Department'],
  endpoints: (builder) => ({

    getDepartments: builder.query({
      query: () => 'departments/',
      providesTags: ['Department'],
    }),

    getDepartment: builder.query({
      query: (id) => `departments/${id}/`,
      providesTags: (result, error, id) => [{ type: 'Department', id }],
    }),

    createDepartment: builder.mutation({
      query: (newDepartment) => ({
        url: 'departments/',
        method: 'POST',
        body: newDepartment,
      }),
      invalidatesTags: ['Department'],
    }),

    updateDepartment: builder.mutation({
      query: ({ id, data }) => ({
        url: `departments/${id}/`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Department', id }],
    }),

    deleteDepartment: builder.mutation({
      query: (id) => ({
        url: `departments/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Department', id }],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useGetDepartmentQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi;
