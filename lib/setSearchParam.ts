import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export const setSearchParam = (params: [x: string], router: AppRouterInstance) => {
    if(typeof window !== 'undefined') {
        const searchparam = new URL(window.location.href).searchParams
        Object.entries(params).forEach(([key, value]) => {
            searchparam.set(key, value)
        });
        router.push(searchparam.toString())
    }
}