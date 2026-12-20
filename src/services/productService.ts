import { products as defaultProducts } from "../data/products";
import { getAdminProducts } from "./adminProductService";
import type { Product, ProductCategory } from "../types";

function getStoredProducts(): Product[] {
  try {
    const storedProducts = getAdminProducts();

    if (storedProducts.length > 0) {
      return storedProducts;
    }

    return defaultProducts;
  } catch {
    return defaultProducts;
  }
}

export const productService = {
  getAll(): Product[] {
    return getStoredProducts().filter(
      (product) => product.isActive,
    );
  },

  getAllIncludingInactive(): Product[] {
    return getStoredProducts();
  },

  getFeatured(): Product[] {
    return this.getAll().filter(
      (product) => product.isFeatured,
    );
  },

  getNewArrivals(): Product[] {
    return this.getAll().filter(
      (product) => product.isNew,
    );
  },

  getSaleProducts(): Product[] {
    return this.getAll().filter(
      (product) => product.isSale,
    );
  },

  getById(id: number): Product | undefined {
    return this.getAll().find(
      (product) => product.id === id,
    );
  },

  getBySlug(slug: string): Product | undefined {
    return this.getAll().find(
      (product) => product.slug === slug,
    );
  },

  getByCategory(
    category: ProductCategory,
  ): Product[] {
    return this.getAll().filter(
      (product) => product.category === category,
    );
  },

  search(searchText: string): Product[] {
    const query = searchText.toLowerCase().trim();

    if (!query) {
      return this.getAll();
    }

    return this.getAll().filter((product) => {
      const searchFields = [
        product.name.uz,
        product.name.ru,
        product.name.en,
        product.description.uz,
        product.description.ru,
        product.description.en,
        product.category,
        product.material.uz,
        product.material.ru,
        product.material.en,
      ];

      return searchFields.some((field) =>
        field.toLowerCase().includes(query),
      );
    });
  },
};
