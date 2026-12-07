"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  Controller,
  type FieldPath,
  useForm,
  useWatch,
} from "react-hook-form";
import { z } from "zod";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { OrderType } from "@/generated/prisma/enums";
import type {
  CreateOrderAction,
  CreateOrderActionResult,
} from "@/lib/orders/new-order-types";
import { createOrderInputSchema } from "@/lib/orders/order-validation";

import {
  accessoryOptions,
  orderTypeOptions,
  physicalConditionOptions,
  toggleCondition,
} from "./data";

type CreateOrderFormInput = z.input<typeof createOrderInputSchema>;
type CreateOrderFormOutput = z.output<typeof createOrderInputSchema>;

const defaultValues: CreateOrderFormInput = {
  type: OrderType.SERVICIO_TECNICO,
  purchaseDocument: "",
  clientName: "",
  clientDocument: "",
  clientWhatsapp: "",
  clientEmail: "",
  equipmentName: "",
  equipmentBrand: "",
  equipmentModel: "",
  equipmentSerial: "",
  accessories: [],
  accessoriesOther: "",
  physicalConditions: [],
  reportedIssue: "",
  observations: "",
};

interface NewOrderFormProps {
  createOrderAction: CreateOrderAction;
  onCreated: (result: Extract<CreateOrderActionResult, { ok: true }>) => void;
}

const requiredMark = <span className="text-red-500">*</span>;

export default function NewOrderForm({
  createOrderAction,
  onCreated,
}: NewOrderFormProps) {
  const t = useTranslations("orders");
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
    clearErrors,
  } = useForm<CreateOrderFormInput, unknown, CreateOrderFormOutput>({
    resolver: zodResolver(createOrderInputSchema),
    defaultValues,
    mode: "onTouched",
  });

  const orderType = useWatch({ control, name: "type" });

  const handleFormSubmit = async (values: CreateOrderFormOutput) => {
    setServerError(null);
    clearErrors();

    let result: CreateOrderActionResult;

    try {
      result = await createOrderAction(values);
    } catch {
      setServerError(t("new.errors.generic"));
      return;
    }

    if (result.ok) {
      onCreated(result);
      return;
    }

    if (result.code === "validation" && result.fieldErrors) {
      setServerError(t("new.errors.serverValidation"));

      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) {
          setError(field as FieldPath<CreateOrderFormInput>, {
            type: "server",
            message: messages[0],
          });
        }
      }

      return;
    }

    setServerError(t(`new.errors.${result.code}`));
  };

  return (
    <form
      className="space-y-6"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
    >
      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>{t("new.title")}</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("new.sections.order")}</CardTitle>
          <CardDescription>{t("new.description")}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field data-invalid={Boolean(errors.type)} className="md:col-span-2">
            <FieldLabel>
              {t("new.fields.type")} {requiredMark}
            </FieldLabel>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(value) => field.onChange(value)}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {orderTypeOptions.map((option) => (
                    <Field
                      key={option.value}
                      orientation="horizontal"
                      className="rounded-[10px] border border-gray-200 p-3 dark:border-gray-800"
                    >
                      <RadioGroupItem
                        id={`order-type-${option.value}`}
                        value={option.value}
                      />
                      <FieldLabel
                        htmlFor={`order-type-${option.value}`}
                        className="cursor-pointer"
                      >
                        {t(option.labelKey)}
                      </FieldLabel>
                    </Field>
                  ))}
                </RadioGroup>
              )}
            />
            <FieldError errors={[errors.type]} />
          </Field>

          {orderType === OrderType.GARANTIA_RMA && (
            <Field
              data-invalid={Boolean(errors.purchaseDocument)}
              className="md:col-span-2"
            >
              <FieldLabel>
                {t("new.fields.purchaseDocument")} {requiredMark}
              </FieldLabel>
              <Input
                {...register("purchaseDocument")}
                placeholder={t("new.placeholders.purchaseDocument")}
                aria-invalid={errors.purchaseDocument ? "true" : undefined}
              />
              <FieldDescription>
                {t("new.help.purchaseDocumentGuarantee")}
              </FieldDescription>
              <FieldError errors={[errors.purchaseDocument]} />
            </Field>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("new.sections.client")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field data-invalid={Boolean(errors.clientName)}>
            <FieldLabel>
              {t("new.fields.clientName")} {requiredMark}
            </FieldLabel>
            <Input
              {...register("clientName")}
              placeholder={t("new.placeholders.clientName")}
              aria-invalid={errors.clientName ? "true" : undefined}
            />
            <FieldError errors={[errors.clientName]} />
          </Field>

          <Field data-invalid={Boolean(errors.clientDocument)}>
            <FieldLabel>
              {t("new.fields.clientDocument")} {requiredMark}
            </FieldLabel>
            <Input
              {...register("clientDocument")}
              inputMode="numeric"
              placeholder={t("new.placeholders.clientDocument")}
              aria-invalid={errors.clientDocument ? "true" : undefined}
            />
            <FieldError errors={[errors.clientDocument]} />
          </Field>

          <Field data-invalid={Boolean(errors.clientWhatsapp)}>
            <FieldLabel>
              {t("new.fields.clientWhatsapp")} {requiredMark}
            </FieldLabel>
            <Input
              {...register("clientWhatsapp")}
              inputMode="tel"
              placeholder={t("new.placeholders.clientWhatsapp")}
              aria-invalid={errors.clientWhatsapp ? "true" : undefined}
            />
            <FieldDescription>{t("new.help.whatsapp")}</FieldDescription>
            <FieldError errors={[errors.clientWhatsapp]} />
          </Field>

          <Field data-invalid={Boolean(errors.clientEmail)}>
            <FieldLabel>
              {t("new.fields.clientEmail")}{" "}
              <span className="font-normal text-gray-500 dark:text-gray-400">
                ({t("new.help.optional")})
              </span>
            </FieldLabel>
            <Input
              {...register("clientEmail")}
              type="email"
              placeholder={t("new.placeholders.clientEmail")}
              aria-invalid={errors.clientEmail ? "true" : undefined}
            />
            <FieldError errors={[errors.clientEmail]} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("new.sections.equipment")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field data-invalid={Boolean(errors.equipmentName)}>
            <FieldLabel>
              {t("new.fields.equipmentName")} {requiredMark}
            </FieldLabel>
            <Input
              {...register("equipmentName")}
              placeholder={t("new.placeholders.equipmentName")}
              aria-invalid={errors.equipmentName ? "true" : undefined}
            />
            <FieldError errors={[errors.equipmentName]} />
          </Field>

          <Field data-invalid={Boolean(errors.equipmentBrand)}>
            <FieldLabel>
              {t("new.fields.equipmentBrand")}{" "}
              <span className="font-normal text-gray-500 dark:text-gray-400">
                ({t("new.help.optional")})
              </span>
            </FieldLabel>
            <Input
              {...register("equipmentBrand")}
              placeholder={t("new.placeholders.equipmentBrand")}
              aria-invalid={errors.equipmentBrand ? "true" : undefined}
            />
            <FieldError errors={[errors.equipmentBrand]} />
          </Field>

          <Field data-invalid={Boolean(errors.equipmentModel)}>
            <FieldLabel>
              {t("new.fields.equipmentModel")}{" "}
              <span className="font-normal text-gray-500 dark:text-gray-400">
                ({t("new.help.optional")})
              </span>
            </FieldLabel>
            <Input
              {...register("equipmentModel")}
              placeholder={t("new.placeholders.equipmentModel")}
              aria-invalid={errors.equipmentModel ? "true" : undefined}
            />
            <FieldError errors={[errors.equipmentModel]} />
          </Field>

          <Field data-invalid={Boolean(errors.equipmentSerial)}>
            <FieldLabel>
              {t("new.fields.equipmentSerial")}{" "}
              <span className="font-normal text-gray-500 dark:text-gray-400">
                ({t("new.help.optional")})
              </span>
            </FieldLabel>
            <Input
              {...register("equipmentSerial")}
              placeholder={t("new.placeholders.equipmentSerial")}
              aria-invalid={errors.equipmentSerial ? "true" : undefined}
            />
            <FieldError errors={[errors.equipmentSerial]} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("new.sections.reception")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <FieldSet>
            <FieldLegend variant="label">
              {t("new.fields.accessories")}
            </FieldLegend>
            <FieldDescription>{t("new.help.accessories")}</FieldDescription>
            <Controller
              control={control}
              name="accessories"
              render={({ field }) => (
                <div className="grid gap-3 sm:grid-cols-2">
                  {accessoryOptions.map((option) => {
                    const checked =
                      field.value?.includes(option.value) ?? false;

                    return (
                      <Field
                        key={option.value}
                        orientation="horizontal"
                        className="w-auto gap-2.5"
                      >
                        <Checkbox
                          id={`accessory-${option.value}`}
                          checked={checked}
                          onCheckedChange={(value) => {
                            const next = new Set(field.value ?? []);

                            if (value) {
                              next.add(option.value);
                            } else {
                              next.delete(option.value);
                            }

                            field.onChange([...next]);
                          }}
                        />
                        <Label
                          htmlFor={`accessory-${option.value}`}
                          className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                          {t(option.labelKey)}
                        </Label>
                      </Field>
                    );
                  })}
                </div>
              )}
            />
            <FieldError errors={[errors.accessories]} />
          </FieldSet>

          <Field data-invalid={Boolean(errors.accessoriesOther)}>
            <FieldLabel>
              {t("new.fields.accessoriesOther")}{" "}
              <span className="font-normal text-gray-500 dark:text-gray-400">
                ({t("new.help.optional")})
              </span>
            </FieldLabel>
            <Input
              {...register("accessoriesOther")}
              placeholder={t("new.placeholders.accessoriesOther")}
              aria-invalid={errors.accessoriesOther ? "true" : undefined}
            />
            <FieldError errors={[errors.accessoriesOther]} />
          </Field>

          <FieldSet data-invalid={Boolean(errors.physicalConditions)}>
            <FieldLegend variant="label">
              {t("new.fields.physicalConditions")} {requiredMark}
            </FieldLegend>
            <FieldDescription>
              {t("new.help.physicalConditions")}
            </FieldDescription>
            <Controller
              control={control}
              name="physicalConditions"
              render={({ field }) => (
                <div className="grid gap-3 sm:grid-cols-2">
                  {physicalConditionOptions.map((option) => {
                    const checked =
                      field.value?.includes(option.value) ?? false;

                    return (
                      <Field
                        key={option.value}
                        orientation="horizontal"
                        className="w-auto gap-2.5"
                      >
                        <Checkbox
                          id={`condition-${option.value}`}
                          checked={checked}
                          onCheckedChange={(value) =>
                            field.onChange(
                              toggleCondition(
                                field.value ?? [],
                                option.value,
                                Boolean(value),
                              ),
                            )
                          }
                        />
                        <Label
                          htmlFor={`condition-${option.value}`}
                          className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                          {t(option.labelKey)}
                        </Label>
                      </Field>
                    );
                  })}
                </div>
              )}
            />
            <FieldError errors={[errors.physicalConditions]} />
          </FieldSet>

          <Field data-invalid={Boolean(errors.reportedIssue)}>
            <FieldLabel>
              {t("new.fields.reportedIssue")} {requiredMark}
            </FieldLabel>
            <Textarea
              {...register("reportedIssue")}
              rows={4}
              placeholder={t("new.placeholders.reportedIssue")}
              aria-invalid={errors.reportedIssue ? "true" : undefined}
            />
            <FieldError errors={[errors.reportedIssue]} />
          </Field>

          <Field data-invalid={Boolean(errors.observations)}>
            <FieldLabel>
              {t("new.fields.observations")}{" "}
              <span className="font-normal text-gray-500 dark:text-gray-400">
                ({t("new.help.optional")})
              </span>
            </FieldLabel>
            <Textarea
              {...register("observations")}
              rows={3}
              placeholder={t("new.placeholders.observations")}
              aria-invalid={errors.observations ? "true" : undefined}
            />
            <FieldError errors={[errors.observations]} />
          </Field>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? t("new.submitting") : t("new.submit")}
        </Button>
      </div>
    </form>
  );
}
