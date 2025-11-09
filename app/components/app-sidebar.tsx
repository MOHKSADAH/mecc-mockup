import * as React from "react"
import {
  IconBell,
  IconChartBar,
  IconFileCheck,
  IconHome,
  IconInnerShadowTop,
  IconPackage,
  IconDeviceMobile,
  IconHelp,
  IconSearch,
  IconSettings,
  IconCalendar,
  IconRobot,
  IconMap,
} from "@tabler/icons-react"

import { NavMain } from "~/components/nav-main"
import { NavSecondary } from "~/components/nav-secondary"
import { NavUser } from "~/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "~/components/ui/sidebar"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: IconHome,
    },
    {
      title: "Assets",
      url: "/assets",
      icon: IconPackage,
    },
    {
      title: "Asset Map",
      url: "/assets/map",
      icon: IconMap,
    },
    {
      title: "Alerts",
      url: "/alerts",
      icon: IconBell,
      badge: 3,
    },
    {
      title: "Schedule",
      url: "/schedule",
      icon: IconCalendar,
    },
    {
      title: "Reports",
      url: "/reports",
      icon: IconChartBar,
    },
    {
      title: "AI Copilot",
      url: "/copilot",
      icon: IconRobot,
    },
    {
      title: "Field Inspector",
      url: "/field-inspector",
      icon: IconDeviceMobile,
    },
    {
      title: "Deferral Request",
      url: "/deferral-request",
      icon: IconFileCheck,
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
  documents: [],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">Team 8</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      {/* <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter> */}
    </Sidebar>
  )
}
