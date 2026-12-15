import { createRouter, createWebHashHistory } from "vue-router"
import { useTastingStore } from "@/stores/tastingSession"

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("@/views/HomeView.vue"),
      beforeEnter: () => {
        useTastingStore().reset()
      },
    },
    {
      path: "/tasting",
      name: "tasting",
      component: () => import("@/views/TastingView.vue"),
    },
    {
      path: "/results",
      name: "results",
      component: () => import("@/views/ResultsView.vue"),
      beforeEnter: () =>
        useTastingStore().isClassificationComplete.value
          ? true
          : { name: "home" },
    },
  ],
})
