"use server";

import { isDemoMode, stripe } from "@/lib/stripe";

export type SignupState = {
  status: "idle" | "success" | "error";
  message?: string;
  customerId?: string;
  demo?: boolean;
};

const PRODUCTS: Record<string, string> = {
  session: "One-time session",
  membership: "Ongoing membership",
};

const PAYMENT_METHODS: Record<string, string> = {
  card: "Card",
  direct_debit: "Direct debit",
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createSignup(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const student = {
    name: text(formData, "studentName"),
    dob: text(formData, "dob"),
    email: text(formData, "email"),
    line1: text(formData, "line1"),
    line2: text(formData, "line2"),
    city: text(formData, "city"),
    postalCode: text(formData, "postalCode"),
  };
  const product = text(formData, "product");
  const paymentMethod = text(formData, "paymentMethod");
  const isGuardian = formData.get("isGuardian") === "on";
  const guardian = {
    name: text(formData, "guardianName"),
    email: text(formData, "guardianEmail"),
    relationship: text(formData, "guardianRelationship"),
  };

  const missing =
    !student.name ||
    !student.dob ||
    !student.email ||
    !student.line1 ||
    !student.city ||
    !student.postalCode ||
    !PRODUCTS[product] ||
    !PAYMENT_METHODS[paymentMethod] ||
    (isGuardian && (!guardian.name || !guardian.email));
  if (missing) {
    return {
      status: "error",
      message: "Please fill in all required fields.",
    };
  }

  // The account holder (payer) is the guardian when one is provided;
  // the student is kept in metadata either way.
  const params = {
    name: isGuardian ? guardian.name : student.name,
    email: isGuardian ? guardian.email : student.email,
    address: {
      line1: student.line1,
      ...(student.line2 ? { line2: student.line2 } : {}),
      city: student.city,
      postal_code: student.postalCode,
    },
    metadata: {
      student_name: student.name,
      student_dob: student.dob,
      student_email: student.email,
      product: PRODUCTS[product],
      payment_method_preference: PAYMENT_METHODS[paymentMethod],
      guardian: isGuardian ? "yes" : "no",
      ...(isGuardian
        ? {
            guardian_name: guardian.name,
            guardian_email: guardian.email,
            guardian_relationship: guardian.relationship || "unspecified",
          }
        : {}),
      signup_source: "join-page",
    },
  };

  if (isDemoMode) {
    return {
      status: "success",
      customerId: `cus_demo_${Date.now().toString(36)}`,
      demo: true,
    };
  }

  try {
    const customer = await stripe!.customers.create(params);
    return { status: "success", customerId: customer.id };
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong creating your account. Please try again.",
    };
  }
}
