import { createBrowserRouter, redirect } from "react-router";
import StudioLayout from "./studio/StudioLayout";

export const router = createBrowserRouter([
    {path: '/',loader: ()=> redirect('/studio')},
    {
        path: "/studio",
        Component: StudioLayout,
        children:[
            {
                index:true,
                lazy: ()=> import('./studio/pages/CataloguePage').then((m)=>({
                    Component:m.default
                }))
            },
            {
                path:'series/:id',
                lazy: ()=> import('./studio/pages/EditSeriesPage').then((m)=>({
                    Component:m.default
                }))
            },
            {
                path:'programmation',
                lazy: ()=> import('./studio/pages/ProgrammationPage').then((m)=>({
                    Component:m.default
                }))
            }
        ]
    }
]);
