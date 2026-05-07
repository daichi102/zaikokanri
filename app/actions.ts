"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizeBarcode } from "@/lib/barcode";

export async function createProduct(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const sku = String(formData.get("sku") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const minQuantity = Number(formData.get("minQuantity") || 0);
  const unitPrice = Number(formData.get("unitPrice") || 0);

  if (!name || !sku) throw new Error("商品名とSKUは必須です。");

  await prisma.product.create({
    data: {
      name,
      sku,
      category: category || null,
      minQuantity: Number.isFinite(minQuantity) ? minQuantity : 0,
      unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
      barcodes: {
        create: [{ code: normalizeBarcode(sku), label: "default" }],
      },
    },
  });

  revalidatePath("/");
}

export async function addBarcodeToProduct(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const code = normalizeBarcode(String(formData.get("code") || ""));
  const label = String(formData.get("label") || "").trim();

  if (!productId || !code) throw new Error("商品とバーコード値は必須です。");

  await prisma.productBarcode.create({
    data: {
      productId,
      code,
      label: label || null,
    },
  });

  revalidatePath("/");
}

async function resolveProductIdByCode(rawCode: string): Promise<string | null> {
  const normalized = normalizeBarcode(rawCode);
  if (!normalized) return null;

  const barcode = await prisma.productBarcode.findUnique({ where: { code: normalized } });
  if (barcode) return barcode.productId;

  const product = await prisma.product.findFirst({ where: { sku: normalized }, select: { id: true } });
  return product?.id ?? null;
}

export async function createMovement(formData: FormData) {
  const movementType = String(formData.get("movementType") || "");
  const quantity = Number(formData.get("quantity") || 0);
  const note = String(formData.get("note") || "").trim();
  const rawCode = String(formData.get("rawCode") || "").trim();
  const operatorName = String(formData.get("operatorName") || "").trim();
  let productId = String(formData.get("productId") || "");

  if (!productId && rawCode) {
    productId = (await resolveProductIdByCode(rawCode)) || "";
  }

  const normalized = normalizeBarcode(rawCode || "");

  if (!productId) {
    await prisma.scanLog.create({
      data: {
        rawCode,
        normalized,
        movementType,
        quantity: Number.isFinite(quantity) ? quantity : 0,
        status: "unresolved",
        message: "該当SKUが見つかりません。",
      },
    });
    throw new Error("該当SKUが見つかりません。");
  }

  if (!["in", "out"].includes(movementType) || quantity <= 0) {
    throw new Error("入出庫データが不正です。");
  }

  await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) throw new Error("商品が見つかりません。");

    const nextQuantity = movementType === "in" ? product.quantity + quantity : product.quantity - quantity;
    if (nextQuantity < 0) throw new Error("在庫不足のため出庫できません。");

    await tx.inventoryMovement.create({
      data: {
        productId,
        movementType,
        quantity,
        note: note || null,
        source: rawCode ? "scanner" : "manual",
        rawCode: rawCode || null,
        operatorName: operatorName || null,
      },
    });

    await tx.product.update({
      where: { id: productId },
      data: { quantity: nextQuantity },
    });

    await tx.scanLog.create({
      data: {
        rawCode: rawCode || product.sku,
        normalized: normalized || normalizeBarcode(product.sku),
        movementType,
        quantity,
        status: "success",
      },
    });
  });

  revalidatePath("/");
  revalidatePath("/scan");
}
