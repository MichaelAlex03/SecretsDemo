'use server'

import { createClient } from "@supabase/supabase-js";
import { DemoData, UpdateType } from "./schema";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "./s3Config";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)


export const fetchData = async () => {

    const { data, error } = await supabase
        .from("demo_data")
        .select("*")
        .eq('id', 1)

    if (error) {
        throw error
    }

    const valid = DemoData.safeParse(data[0]);

    if (!valid.success) {
        throw new Error('Invalid data')
    }

    return valid
}


export const generateUploadUrl = async (fileType: string) => {

    if (!fileType) {
        return {
            success: false,
            error: 'no filetype'
        }
    }

    const fileExtension = fileType.split('/')[1];
    const key = `${uuidv4()}.${fileExtension}`;

    const command = new PutObjectCommand({
        Bucket: process.env.BUCKET_NAME,
        Key: key,
        ContentType: fileType
    })

    try {

        const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 })
        return {
            success: true,
            data: { uploadUrl, key }
        }

    } catch (error) {
        return {
            success: false,
            error: 'could not generate presigned url'
        }
    }

}

export const generateDownloadUrl = async () => {

    const { data, error } = await supabase
        .from('demo_data')
        .select('*')
        .eq('id', 1)

    if (error) {
        return {
            success: false,
            error: 'unable to fetch data'
        }
    }

    const validData = DemoData.safeParse(data[0]);
    if (!validData.success) {
        return {
            success: false,
            error: 'invalid data'
        }
    }

    if(validData.data.profile_image_key === null){
        return {
            success: false,
            error: 'no image for this user'
        }
    }

    const command = new GetObjectCommand({
        Bucket: process.env.BUCKET_NAME,
        Key: validData.data.profile_image_key
    })


    try {

        const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 300 })
        return {
            success: true,
            data: downloadUrl
        }

    } catch (error) {
        return {
            success: false,
            error: 'could not generate presigned url'
        }
    }

}

export const updateProfile = async (profileData: UpdateType) => {

    const { error } = await supabase
        .from('demo_data')
        .update(profileData)
        .eq('id', 1)

    if (error){
        return {
            success: false,
            error: 'could not update'
        }
    }

    return {
        success: true,
        error: 'update successful'
    }

}