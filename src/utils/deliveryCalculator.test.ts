import { describe, it, expect } from "vitest";
import {
  calculateDeliveryFee,
  DEFAULT_BASE_FEE,
  QUANTITY_SURCHARGES,
} from "./deliveryCalculator";

describe("deliveryCalculator", () => {
  describe("five explicitly priced routes", () => {
    it("Wuse → Gosa + Small = ₦2,500", () => {
      const result = calculateDeliveryFee("wuse", "gosa", "small");
      expect(result.baseFee).toBe(2000);
      expect(result.quantitySurcharge).toBe(500);
      expect(result.totalDeliveryFee).toBe(2500);
    });

    it("Wuse → Karmo + Medium = ₦4,000", () => {
      const result = calculateDeliveryFee("wuse", "karmo", "medium");
      expect(result.baseFee).toBe(2500);
      expect(result.quantitySurcharge).toBe(1500);
      expect(result.totalDeliveryFee).toBe(4000);
    });

    it("Wuse → Kubwa + Large = ₦6,500", () => {
      const result = calculateDeliveryFee("wuse", "kubwa", "large");
      expect(result.baseFee).toBe(4000);
      expect(result.quantitySurcharge).toBe(2500);
      expect(result.totalDeliveryFee).toBe(6500);
    });

    it("Gosa → Kubwa + Small = ₦3,500", () => {
      const result = calculateDeliveryFee("gosa", "kubwa", "small");
      expect(result.baseFee).toBe(3000);
      expect(result.quantitySurcharge).toBe(500);
      expect(result.totalDeliveryFee).toBe(3500);
    });

    it("Karmo → Nyanya + Medium = ₦5,000", () => {
      const result = calculateDeliveryFee("karmo", "nyanya", "medium");
      expect(result.baseFee).toBe(3500);
      expect(result.quantitySurcharge).toBe(1500);
      expect(result.totalDeliveryFee).toBe(5000);
    });
  });

  describe("route direction is not equivalent", () => {
    it("Gosa → Wuse uses default fee (not ₦2,000)", () => {
      const result = calculateDeliveryFee("gosa", "wuse", "small");
      expect(result.baseFee).toBe(DEFAULT_BASE_FEE);
      expect(result.totalDeliveryFee).toBe(DEFAULT_BASE_FEE + QUANTITY_SURCHARGES.small);
    });

    it("Kubwa → Wuse uses default fee (not ₦4,000)", () => {
      const result = calculateDeliveryFee("kubwa", "wuse", "medium");
      expect(result.baseFee).toBe(DEFAULT_BASE_FEE);
    });

    it("Nyanya → Karmo uses default fee (not ₦3,500)", () => {
      const result = calculateDeliveryFee("nyanya", "karmo", "large");
      expect(result.baseFee).toBe(DEFAULT_BASE_FEE);
    });
  });

  describe("default / unspecified routes", () => {
    it("Any unspecified route + Small = ₦3,500", () => {
      const result = calculateDeliveryFee("mararaba", "gwagwalada", "small");
      expect(result.baseFee).toBe(3000);
      expect(result.quantitySurcharge).toBe(500);
      expect(result.totalDeliveryFee).toBe(3500);
    });

    it("Kuje → Mararaba + Large = ₦5,500", () => {
      const result = calculateDeliveryFee("kuje", "mararaba", "large");
      expect(result.baseFee).toBe(3000);
      expect(result.quantitySurcharge).toBe(2500);
      expect(result.totalDeliveryFee).toBe(5500);
    });

    it("Gwagwalada → Nyanya + Medium = ₦4,500", () => {
      const result = calculateDeliveryFee("gwagwalada", "nyanya", "medium");
      expect(result.baseFee).toBe(3000);
      expect(result.quantitySurcharge).toBe(1500);
      expect(result.totalDeliveryFee).toBe(4500);
    });
  });

  describe("quantity surcharges", () => {
    it("Small surcharge is ₦500", () => {
      expect(QUANTITY_SURCHARGES.small).toBe(500);
    });

    it("Medium surcharge is ₦1,500", () => {
      expect(QUANTITY_SURCHARGES.medium).toBe(1500);
    });

    it("Large surcharge is ₦2,500", () => {
      expect(QUANTITY_SURCHARGES.large).toBe(2500);
    });
  });

  describe("DEFAULT_BASE_FEE", () => {
    it("is ₦3,000", () => {
      expect(DEFAULT_BASE_FEE).toBe(3000);
    });
  });

  describe("breakdown structure", () => {
    it("returns baseFee, quantitySurcharge, and totalDeliveryFee", () => {
      const result = calculateDeliveryFee("wuse", "gosa", "medium");
      expect(result).toHaveProperty("baseFee", 2000);
      expect(result).toHaveProperty("quantitySurcharge", 1500);
      expect(result).toHaveProperty("totalDeliveryFee", 3500);
    });

    it("totalDeliveryFee equals baseFee + quantitySurcharge", () => {
      const result = calculateDeliveryFee("karmo", "nyanya", "large");
      expect(result.totalDeliveryFee).toBe(result.baseFee + result.quantitySurcharge);
    });
  });
});
