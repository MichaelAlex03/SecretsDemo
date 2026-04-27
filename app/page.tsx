"use client"

import { createClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { DemoData, UpdateType } from "./schema";
import { fetchData, generateDownloadUrl, generateUploadUrl, updateProfile } from "./actions";

interface DemoData {
  first_name: string
  last_name: string
}

export default function Home() {

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayUrl, setDisplayUrl] = useState('')
  const [profileImageKey, setProfileImageKey] = useState<string | null>('');
  const [images, setImage] = useState<File | null>(null);

  const handleImageUpdate = async (image: File) => {

    console.log(image)
    if (!image) return

    const fileType = image.type
    const uploadResponse = await generateUploadUrl(fileType)

    if (!uploadResponse.success) {
      alert('failed to generate presigned url')
      return
    }

    if (!uploadResponse.data) return

    const uploadRes = await fetch(uploadResponse.data.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': fileType },
      body: image
    })

    if (!uploadRes.ok) {
      alert('upload failed')
      setDisplayUrl(imageUrl)
      return;
    }

    let input: UpdateType = {
      first_name: firstName,
      last_name: lastName,
      profile_image_key: uploadResponse.data.key
    }

    const response = await updateProfile(input)

    if (!response.success) {
      alert('uploads failed')
      return
    }
    alert('uploads success')

  }

  const handleUpdateData = async () => {

    let input: UpdateType = {
      first_name: firstName,
      last_name: lastName,
      profile_image_key: profileImageKey
    }

    const response = await updateProfile(input);

    if (!response.success) {
      alert('update failed')
      return
    }
    alert('update success')
  }

  useEffect(() => {
    const fetchDownloadUrl = async () => {
      const response = await generateDownloadUrl();
      if (response.success && response.data) {
        setImageUrl(response.data)
        setDisplayUrl(response.data)
      }
    }

    const fetchUser = async () => {
      const valid = await fetchData()
      setFirstName(valid.data.first_name)
      setLastName(valid.data.last_name)
      setProfileImageKey(valid.data.profile_image_key)
    }

    fetchUser()
    fetchDownloadUrl()
  }, [])

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center gap-8 py-32 px-16 bg-white dark:bg-black">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          Profile
        </h1>

        {/* Profile Image Picker */}
        <label className="relative h-28 w-28 rounded-full border-2 border-dashed border-zinc-300 dark:border-zinc-600 overflow-hidden flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-500 transition-colors cursor-pointer">
          {imageUrl ? (
            <img
              src={displayUrl}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <svg
              className="h-10 w-10 text-zinc-400 dark:text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
              />
            </svg>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              console.log(file)
              if (!file) return;

              setDisplayUrl(URL.createObjectURL(file));
              handleImageUpdate(file)
            }}
            className="hidden"
          />
        </label>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 -mt-4">
          Click to select a photo
        </p>

        {/* Name Fields */}
        <div className="flex w-full max-w-md flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="firstName"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              First name
            </label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Enter your first name"
              className="rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-3 py-2 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="lastName"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Last name
            </label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Enter your last name"
              className="rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-3 py-2 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>
        </div>

        <button type="button" onClick={handleUpdateData}>
          Save
        </button>
      </main>
    </div>
  );
}
