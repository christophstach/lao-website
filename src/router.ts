import { lazy } from "solid-js";
import { createRouter } from "@solidjs/router";

export const Router = createRouter({
  routes: [
    { path: "/", component: lazy(() => import("./pages/Home")) },
    { path: "/stage", component: lazy(() => import("./pages/Stage")) },
    { path: "/studio", component: lazy(() => import("./pages/Studio")) },
    { path: "/about", component: lazy(() => import("./pages/About")) },
    { path: "/contact", component: lazy(() => import("./pages/Contact")) },
    { path: "*404", component: lazy(() => import("./pages/NotFound")) },
  ],
});

export const { paths } = Router;
