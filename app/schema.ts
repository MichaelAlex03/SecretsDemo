import * as z from "zod";

export const DemoData = z.object({
    id: z.number(),
    first_name: z.string(),
    last_name: z.string(),
    profile_image_key: z.string().nullable()
})

export type DateType = z.infer<typeof DemoData>


export const UpdateData = z.object({
    first_name: z.string(),
    last_name: z.string(),
    profile_image_key: z.string().nullable()
})

export type UpdateType = z.infer<typeof UpdateData>