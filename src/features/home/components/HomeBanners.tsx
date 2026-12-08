import { SiteImage } from '@/components/ui/SiteImage'
import { Link } from 'react-router'
import { CommercialSlider } from '@/features/home/components/CommercialSlider'
import { visualAssets } from '@/config/media'
import { getValidatedWhatsAppUrl } from '@/lib/whatsapp'

export function HomeBanners() {
  const combosUrl = getValidatedWhatsAppUrl(
    '¡Hola! Me gustaría recibir información sobre los combos para eventos.',
  )
  const detailsTitle = 'Tu evento, tu estilo.'
  const combosTitle = 'Todo combina con tu gran día.'
  return (
    <CommercialSlider
      label="Banners comerciales"
      slides={[
        {
          id: 'details',
          title: detailsTitle,
          content: (
            <div className="home-banner">
              <h2 className="sr-only">{detailsTitle}</h2>
              <SiteImage
                src={visualAssets.banners.details.src}
                alt={visualAssets.banners.details.alt}
                width={visualAssets.banners.details.width}
                height={visualAssets.banners.details.height}
                fetchPriority="high"
                decoding="async"
              />
              <div className="home-banner-action">
                <Link to="/catalogo" className="button button--primary">
                  Explorá el catálogo
                </Link>
              </div>
            </div>
          ),
        },
        {
          id: 'combos',
          title: combosTitle,
          content: (
            <div className="home-banner">
              <h2 className="sr-only">{combosTitle}</h2>
              <SiteImage
                src={visualAssets.banners.combos.src}
                alt={visualAssets.banners.combos.alt}
                width={visualAssets.banners.combos.width}
                height={visualAssets.banners.combos.height}
                fetchPriority="low"
                decoding="async"
              />
              {combosUrl && (
                <div className="home-banner-action">
                  <a
                    className="button button--primary"
                    href={combosUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Cotizar por WhatsApp
                  </a>
                </div>
              )}
            </div>
          ),
        },
      ]}
    />
  )
}
