import Image from 'next/image'

interface PromoBannerProps {
    images: string[]
}

export function PromoBanner({ images }: PromoBannerProps) {
    if (images.length === 0) return null

    return (
        <section className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">
                Ofertas y Promociones
            </h2>

            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x">
                {images.map((url, index) => (
                    <div
                        key={index}
                        className="relative aspect-[21/9] min-w-[320px] sm:min-w-[480px] lg:min-w-[600px] flex-shrink-0 snap-start rounded-xl overflow-hidden shadow-sm bg-gray-50 border border-gray-100"
                    >
                        <Image
                            src={url}
                            alt={`Promoción ${index + 1}`}
                            fill
                            className="object-contain object-center"
                            sizes="(max-width: 640px) 320px, (max-width: 1024px) 480px, 600px"
                        />
                    </div>
                ))}
            </div>
        </section>
    )
}
