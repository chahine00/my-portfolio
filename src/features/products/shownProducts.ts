// The products this copy of the site shows: the published ones on the live site, and the drafts
// too while developing (npm run dev), so a product can be previewed before it goes public.
// See src/data/products.ts.

import { products, publishedProducts } from '../../data/products.ts'

export const shownProducts = import.meta.env.DEV ? products : publishedProducts

// Out and usable (live or in beta): the home page's Products section, the hero's "See our
// products" and the menu's link. The others, still being built, are the home page's "Now
// building" (NowBuilding.tsx), honestly labeled.
const isOut = (product: (typeof products)[number]) => product.status === 'live' || product.status === 'beta'
export const launchedProducts = shownProducts.filter(isOut)
export const labProducts = shownProducts.filter((product) => !isOut(product))
export const hasProducts = launchedProducts.length > 0
