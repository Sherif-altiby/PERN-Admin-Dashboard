"use client";

import { Refine } from "@refinedev/core";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import React from "react";

import routerProvider from "@refinedev/nextjs-router";

import "@/app/globals.css";
import { Toaster } from "@/components/refine-ui/notification/toaster";
import { useNotificationProvider } from "@/components/refine-ui/notification/use-notification-provider";
import { ThemeProvider } from "@/components/refine-ui/theme/theme-provider";
import { dataProvider } from "@providers/data-provider";
import { BookOpen, GraduationCap, Home } from "lucide-react";
import { Layout } from "@components/refine-ui/layout/layout";

type RefineContextProps = {
  children: React.ReactNode;
};

export const RefineContext = ({ children }: RefineContextProps) => {
  const notificationProvider = useNotificationProvider();

  return (
    <RefineKbarProvider>
      <ThemeProvider>
        <Refine
          dataProvider={dataProvider}
          notificationProvider={notificationProvider}
          routerProvider={routerProvider}
          options={{
            syncWithLocation: true,
            warnWhenUnsavedChanges: true,
          }}
          resources={[
            { name: "dashboard", list: '/', meta: {label: "Home ", icon: <Home />} },
            { name: "subjects", list: '/subjects', create: "/subjects/create" ,meta: {label: "Subjects ", icon: <BookOpen />} },
            { name: "classes", list: '/classes', create: "/classes/create" ,meta: {label: "Classes ", icon: <GraduationCap />} },
          ]}
        >
          <Layout> {children} </Layout>
          <Toaster />
          <RefineKbar />
        </Refine>
      </ThemeProvider>
    </RefineKbarProvider>
  );
};
