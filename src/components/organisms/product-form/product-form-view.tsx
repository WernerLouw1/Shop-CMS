import { ArrowLeft, Check, PackageOpen } from "lucide-react";
import { Controller } from "react-hook-form";
import { categories } from "../../../data";
import { Button } from "../../atoms/button";
import { Checkbox } from "../../atoms/checkbox";
import { Input } from "../../atoms/input";
import { Alert } from "../../molecules/alert";
import { FormField } from "../../molecules/form-field";
import { SelectField } from "../../molecules/select-field";
import { productFormMessages as messages } from "./messages";
import { FormSectionHeader } from "./partials/form-section-header";
import { PriceMargin } from "./partials/price-margin";
import type { ProductFormViewProps } from "./properties";
import { readFormNumber } from "./product-form.utils";

export function ProductFormView({
  product,
  form,
  submitted,
  saveError,
  onSubmit,
  onLeave,
}: ProductFormViewProps) {
  const {
    register,
    control,
    formState: { errors, isSubmitting },
  } = form;
  return (
    <div className="form-page">
      <button className="back-link" onClick={onLeave}>
        <ArrowLeft size={17} />
        {messages.back}
      </button>
      <div className="page-heading form-heading">
        <div>
          <h1>{product ? messages.editTitle : messages.createTitle}</h1>
          <p>{product ? messages.editDescription : messages.createDescription}</p>
        </div>
      </div>
      {submitted && (
        <Alert tone="success">
          <strong>{messages.saved}</strong>
        </Alert>
      )}
      {saveError && (
        <Alert tone="error">
          <strong>{saveError}</strong>
        </Alert>
      )}
      <form className="product-form" aria-label={messages.formLabel} onSubmit={onSubmit} noValidate>
        <section className="form-card">
          <FormSectionHeader
            icon={<PackageOpen size={19} />}
            title={messages.informationTitle}
            description={messages.informationDescription}
          />
          <div className="field-grid">
            <FormField label={messages.name} id="name" error={errors.name?.message} wide>
              <Input
                id="name"
                placeholder={messages.namePlaceholder}
                error={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name")}
              />
            </FormField>
            <FormField label={messages.sku} id="sku" error={errors.sku?.message}>
              <Input
                id="sku"
                placeholder={messages.skuPlaceholder}
                error={!!errors.sku}
                aria-describedby={errors.sku ? "sku-error" : undefined}
                {...register("sku")}
              />
            </FormField>
            <SelectField
              label={messages.category}
              id="category"
              placeholder={messages.categoryPlaceholder}
              options={categories.map((category) => ({ label: category, value: category }))}
              error={errors.category?.message}
              {...register("category")}
            />
            <FormField
              label={messages.description}
              id="description"
              error={errors.description?.message}
              wide
            >
              <textarea
                id="description"
                className={`input textarea ${errors.description ? "input-error" : ""}`}
                aria-invalid={!!errors.description}
                aria-describedby={errors.description ? "description-error" : undefined}
                placeholder={messages.descriptionPlaceholder}
                {...register("description")}
              />
            </FormField>
          </div>
        </section>
        <section className="form-card">
          <FormSectionHeader
            icon={messages.currency}
            title={messages.pricingTitle}
            description={messages.pricingDescription}
          />
          <div className="field-grid">
            <FormField label={messages.costPrice} id="costPrice" error={errors.costPrice?.message}>
              <div className="money-input">
                <span>{messages.currency}</span>
                <Input
                  id="costPrice"
                  type="number"
                  step="0.01"
                  error={!!errors.costPrice}
                  aria-describedby={errors.costPrice ? "costPrice-error" : undefined}
                  {...register("costPrice", { setValueAs: readFormNumber })}
                />
              </div>
            </FormField>
            <FormField
              label={messages.sellingPrice}
              id="sellingPrice"
              error={errors.sellingPrice?.message}
            >
              <div className="money-input">
                <span>{messages.currency}</span>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  error={!!errors.sellingPrice}
                  aria-describedby={errors.sellingPrice ? "sellingPrice-error" : undefined}
                  {...register("sellingPrice", { setValueAs: readFormNumber })}
                />
              </div>
            </FormField>
            <FormField label={messages.stock} id="stock" error={errors.stock?.message}>
              <Input
                id="stock"
                type="number"
                error={!!errors.stock}
                aria-describedby={errors.stock ? "stock-error" : undefined}
                {...register("stock", { setValueAs: readFormNumber })}
              />
            </FormField>
            <FormField label={messages.minStock} id="minStock" error={errors.minStock?.message}>
              <Input
                id="minStock"
                type="number"
                error={!!errors.minStock}
                aria-describedby={errors.minStock ? "minStock-error" : undefined}
                {...register("minStock", { setValueAs: readFormNumber })}
              />
            </FormField>
          </div>
          <PriceMargin control={control} />
        </section>
        <section className="form-card status-card">
          <Controller
            control={control}
            name="active"
            render={({ field }) => (
              <Checkbox
                label={messages.active}
                description={messages.activeDescription}
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </section>
        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onLeave}>
            {messages.cancel}
          </Button>
          <Button type="submit" loading={isSubmitting}>
            <Check size={17} />
            {product ? messages.save : messages.create}
          </Button>
        </div>
      </form>
    </div>
  );
}
