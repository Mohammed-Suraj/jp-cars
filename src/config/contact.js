export const WHATSAPP_NUMBER = '918925540735'
export const CALL_NUMBER_1 = '+918925540735'
export const CALL_NUMBER_2 = '+919080721528'

export const PHONES = [
  { display: '89255 40735', number: CALL_NUMBER_1, href: `tel:${CALL_NUMBER_1}` },
  { display: '90807 21528', number: CALL_NUMBER_2, href: `tel:${CALL_NUMBER_2}` },
]

export const HERO_WHATSAPP_MESSAGE =
  "Hi JP Cars Kovai, I'm looking for a used car."

export const GENERAL_WHATSAPP_MESSAGE =
  "Hi JP Cars Kovai, I'm looking for a used car. Please share available options."

export function whatsappLink(message = GENERAL_WHATSAPP_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function carWhatsappMessage({ year, brand, model, priceFormatted, url }) {
  return `Hi, I'm interested in ${year} ${brand} ${model} (${priceFormatted}). Link: ${url}`
}
