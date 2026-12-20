import { supabase } from "../lib/supabase";
import type {
  Product,
  ProductCategory,
} from "../types";

type ProductRow = {
  id: number;
  slug: string;
  name: Product["name"];
  description: Product["description"];
  category: ProductCategory;
  price: number;
  old_price: number | null;
  stock: number;
  images: string[];
  colors: string[];
  sizes: string[];
  material: Product["material"];
  softness: Product["softness"];
  season: Product["season"];
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_new: boolean;
  is_sale: boolean;
  is_active: boolean;
};

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    category: row.category,
    price: Number(row.price),
    oldPrice:
      row.old_price === null
        ? undefined
        : Number(row.old_price),
    stock: Number(row.stock),
    images: row.images ?? [],
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    material: row.material,
    softness: row.softness,
    season: row.season,
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    isFeatured: row.is_featured,
    isNew: row.is_new,
    isSale: row.is_sale,
    isActive: row.is_active,
  };
}

async function getProducts(
  includeInactive = false,
): Promise<Product[]> {
  let query = supabase
    .from("products")
    .select("*")
    .order("id", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return (data as ProductRow[]).map(mapProduct);
}

export const supabaseProductService = {
  async getAll(): Promise<Product[]> {
    return getProducts();
  },

  async getAllIncludingInactive(): Promise<Product[]> {
    return getProducts(true);
  },

  async getById(
    id: number,
  ): Promise<Product | undefined> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data
      ? mapProduct(data as ProductRow)
      : undefined;
  },

  async getBySlug(
    slug: string,
  ): Promise<Product | undefined> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data
      ? mapProduct(data as ProductRow)
      : undefined;
  },

  async getFeatured(): Promise<Product[]> {
    const products = await getProducts();

    return products.filter(
      (product) => product.isFeatured,
    );
  },

  async getNewArrivals(): Promise<Product[]> {
    const products = await getProducts();

    return products.filter(
      (product) => product.isNew,
    );
  },

  async getSaleProducts(): Promise<Product[]> {
    const products = await getProducts();

    return products.filter(
      (product) => product.isSale,
    );
  },

  async getByCategory(
    category: ProductCategory,
  ): Promise<Product[]> {
    const products = await getProducts();

    return products.filter(
      (product) => product.category === category,
    );
  },
};
