"use client";

import { BACKEND_BASE_URL } from "@constants";
import { createDataProvider, CreateDataProviderOptions } from "@refinedev/rest";
import { ListResponse } from "@types";

const options: CreateDataProviderOptions = {
    getList: {
        getEndpoint: ({resource}) => resource,

        buildQueryParams: async ({ resource, pagination, filters }) => {
            const params: Record<string, string | number> = {};
      
            if (pagination?.mode !== "off") {
              const page = pagination?.currentPage ?? 1;
              const pageSize = pagination?.pageSize ?? 10;
      
              params.page = page;
              params.limit = pageSize;
            }
      
            filters?.forEach((filter) => {
              const field = "field" in filter ? filter.field : "";
              const value = String(filter.value);
      
              if (field === "role") {
                params.role = value;
              }
      
              if (resource === "departments") {
                if (field === "name" || field === "code") params.search = value;
              }
      
              if (resource === "users") {
                if (field === "search" || field === "name" || field === "email") {
                  params.search = value;
                }
              }
      
              if (resource === "subjects") {
                if (field === "department") params.department = value;
                if (field === "name" || field === "code") params.search = value;
              }
      
              if (resource === "classes") {
                if (field === "name") params.search = value;
                if (field === "subject") params.subject = value;
                if (field === "teacher") params.teacher = value;
              }
            });
      
            return params;
          },

        mapResponse: async (response) => {
            const payload: ListResponse = await response.json()
            
            return payload.data ?? []
        },

        getTotalCount: async (response) => {
            const payload: ListResponse = await response.json();

            console.log("From provider: ", payload)

            return payload.pagination?.total ?? payload.data?.length ?? 0
        }
    }
}

const { dataProvider }  = createDataProvider(BACKEND_BASE_URL || "http://localhost:5000/api/", options)

export { dataProvider }