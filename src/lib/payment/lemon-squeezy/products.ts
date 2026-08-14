// src/lib/payment/lemon-squeezy/products.ts

import { supabaseAdmin } from '@/lib/supabase/admin';

export interface ProductMapping {
  lemonSqueezyProductId: string;
  lemonSqueezyVariantId: string;
  resourceType: 'course' | 'assessment' | 'subscription_plan' | 'bundle';
  resourceId: string;
  academyProductId: string;
  academyPriceId: string;
}

// =============================================
// MAPPING FUNCTIONS
// =============================================

export async function getAcademyProductFromLemonSqueezy(
  productId: string,
  variantId: string
): Promise<ProductMapping | null> {
  // Query the academy_products table to find the mapping
  const { data, error } = await supabaseAdmin
    .from('academy_products')
    .select(`
      *,
      academy_product_prices!inner (*)
    `)
    .eq('resource_id', productId)
    .single();

  if (error || !data) {
    console.error('Product mapping not found:', { productId, variantId, error });
    return null;
  }

  // Find the matching price for the variant
  const price = data.academy_product_prices?.find(
    (p: any) => p.lemon_squeezy_variant_id === variantId
  );

  if (!price) {
    console.error('Variant mapping not found:', { variantId });
    return null;
  }

  return {
    lemonSqueezyProductId: productId,
    lemonSqueezyVariantId: variantId,
    resourceType: data.resource_type,
    resourceId: data.resource_id,
    academyProductId: data.id,
    academyPriceId: price.id,
  };
}

// =============================================
// CREATE MAPPING
// =============================================

export async function createProductMapping(
  mapping: Omit<ProductMapping, 'academyProductId' | 'academyPriceId'>
): Promise<ProductMapping> {
  // First create the academy product
  const { data: product, error: productError } = await supabaseAdmin
    .from('academy_products')
    .insert({
      name: `Lemon Squeezy Product - ${mapping.lemonSqueezyProductId}`,
      slug: `ls-${mapping.lemonSqueezyProductId}`,
      product_type: 'exam', // Will be overridden by resource type
      resource_type: mapping.resourceType,
      resource_id: mapping.resourceId,
      is_active: true,
    })
    .select()
    .single();

  if (productError) throw productError;

  // Then create the price
  const { data: price, error: priceError } = await supabaseAdmin
    .from('academy_product_prices')
    .insert({
      product_id: product.id,
      amount: 0, // Will be updated from Lemon Squeezy
      currency: 'USD',
      interval: 'one_time',
      is_active: true,
    })
    .select()
    .single();

  if (priceError) throw priceError;

  return {
    ...mapping,
    academyProductId: product.id,
    academyPriceId: price.id,
  };
}