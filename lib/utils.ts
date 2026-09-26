import { createCn } from "cn/config"

// cn() junta clases de Tailwind y resuelve conflictos. Le registramos la escala
// tipográfica de iOS (text-body, text-title-1, ...) para que no la confunda con colores.
export const cn = createCn({
  extend: {
    theme: {
      text: [
        "large-title", "title-1", "title-2", "title-3", "headline", "body",
        "callout", "subhead", "footnote", "caption",
      ],
    },
  },
})
