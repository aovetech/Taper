"use client"

import * as React from "react"

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> { }

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
    ({ className, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700 ${className || ''}`}
                {...props}
            />
        )
    }
)
Avatar.displayName = "Avatar"

interface AvatarImageProps extends React.ImgHTMLAttributes<HTMLImageElement> { }

const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(
    ({ className, ...props }, ref) => {
        return (
            <img
                ref={ref}
                className={`aspect-square h-full w-full ${className || ''}`}
                {...props}
            />
        )
    }
)
AvatarImage.displayName = "AvatarImage"

interface AvatarFallbackProps extends React.HTMLAttributes<HTMLDivElement> { }

const AvatarFallback = React.forwardRef<HTMLDivElement, AvatarFallbackProps>(
    ({ className, children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={`flex h-full w-full items-center justify-center rounded-full bg-gray-300 dark:bg-gray-600 text-sm font-medium ${className || ''}`}
                {...props}
            >
                {children}
            </div>
        )
    }
)
AvatarFallback.displayName = "AvatarFallback"

export { Avatar, AvatarImage, AvatarFallback }
