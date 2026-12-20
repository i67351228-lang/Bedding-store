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
  images: string[] | null;
  colors: string[] | null;
  sizes: string[] | null;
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
    id: Number(row.id),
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

function productToRow(product: Product) {
  return {
    slug: product.slug,
    name: product.name,
    description: product.description,
    category: product.category,
    price: product.price,
    old_price: product.oldPrice ?? null,
    stock: product.stock,
    images: product.images,
    colors: product.colors,
    sizes: product.sizes,
    material: product.material,
    softness: product.softness,
    season: product.season,
    rating: product.rating,
    review_count: product.reviewCount,
    is_featured: product.isFeatured,
    is_new: product.isNew,
    is_sale: product.isSale,
    is_active: product.isActive,
  };
}

export const supabaseAdminProductService = {
  async getAll(): Promise<Product[]> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return (data as ProductRow[]).map(mapProduct);
  },

  async getById(
    productId: number,
  ): Promise<Product | undefined> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data
      ? mapProduct(data as ProductRow)
      : undefined;
  },

  async create(product: Product): Promise<Product> {
    const { data: lastProduct, error: lastError } =
      await supabase
        .from("products")
        .select("id")
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (lastError) {
      throw new Error(lastError.message);
    }

    const nextId = Number(lastProduct?.id ?? 0) + 1;

    const { data, error } = await supabase
      .from("products")
      .insert({
        id: nextId,
        ...productToRow(product),
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapProduct(data as ProductRow);
  },

  async update(product: Product): Promise<Product> {
    const { data, error } = await supabase
      .from("products")
      .update(productToRow(product))
      .eq("id", product.id)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapProduct(data as ProductRow);
  },

  async delete(productId: number): Promise<void> {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async updateStatus(
    productId: number,
    isActive: boolean,
  ): Promise<void> {
    const { error } = await supabase
      .from("products")
      .update({ is_active: isActive })
      .eq("id", productId);

    if (error) {
      throw new Error(error.message);
    }
  },
};
