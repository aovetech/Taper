"use client"

import { UploadDropzone } from "@/lib/uploadthing"
import { X, Check } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface FileUploadProps {
    endpoint: "imageUploader"
    value?: string
    onChange: (url?: string) => void
}

export const FileUpload = ({
    endpoint,
    value,
    onChange
}: FileUploadProps) => {
    const [urlInput, setUrlInput] = useState("")

    const fileType = value?.split(".").pop()

    if (value && fileType !== "pdf") {
        return (
            <div className="relative w-40 h-40">
                <Image
                    fill
                    src={value}
                    alt="Upload"
                    className="rounded-md object-cover"
                />
                <Button
                    onClick={() => onChange("")}
                    className="absolute top-0 right-0 h-6 w-6 p-1 rounded-full bg-rose-500 hover:bg-rose-600 shadow-sm"
                    type="button"
                    variant="ghost"
                >
                    <X className="h-4 w-4 text-white" />
                </Button>
            </div>
        )
    }

    const handleUrlSubmit = () => {
        if (urlInput.trim()) {
            onChange(urlInput.trim())
            setUrlInput("")
        }
    }

    return (
        <Tabs defaultValue="upload" className="w-full max-w-[400px]">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Subir Imagen</TabsTrigger>
                <TabsTrigger value="url">Pegar URL</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="mt-4">
                <UploadDropzone
                    endpoint={endpoint}
                    onClientUploadComplete={(res) => {
                        // Make sure we have a valid response
                        if (res && res.length > 0) {
                            onChange(res[0].url)
                        }
                    }}
                    onUploadError={(error: Error) => {
                        alert(`Error al subir: ${error.message}`);
                    }}
                    className="ut-label:text-sm ut-allowed-content:ut-uploading:text-red-300"
                />
            </TabsContent>

            <TabsContent value="url" className="mt-4 flex gap-2">
                <Input
                    placeholder="https://ejemplo.com/imagen.jpg"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault()
                            handleUrlSubmit()
                        }
                    }}
                />
                <Button
                    type="button"
                    onClick={handleUrlSubmit}
                    disabled={!urlInput.trim()}
                >
                    <Check className="h-4 w-4" />
                </Button>
            </TabsContent>
        </Tabs>
    )
}
