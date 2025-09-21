import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from './button'
import { Input } from './input'
import { Textarea } from './textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './form'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export interface FormFieldConfig {
  name: string
  label: string
  type: 'text' | 'email' | 'number' | 'textarea' | 'select' | 'date' | 'multiselect'
  placeholder?: string
  description?: string
  required?: boolean
  options?: Array<{ value: string; label: string }>
  validation?: z.ZodType<any>
  defaultValue?: any
}

interface DynamicFormProps {
  fields: FormFieldConfig[]
  onSubmit: (data: any) => Promise<void>
  defaultValues?: Record<string, any>
  submitLabel?: string
  isLoading?: boolean
  className?: string
}

export function DynamicForm({
  fields,
  onSubmit,
  defaultValues = {},
  submitLabel = 'Submit',
  isLoading = false,
  className
}: DynamicFormProps) {
  // Create dynamic schema
  const schema = z.object(
    fields.reduce((acc, field) => {
      let fieldSchema = field.validation || z.string()
      
      if (!field.required) {
        fieldSchema = fieldSchema.optional()
      }
      
      acc[field.name] = fieldSchema
      return acc
    }, {} as Record<string, z.ZodType<any>>)
  )

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ...fields.reduce((acc, field) => {
        acc[field.name] = field.defaultValue || ''
        return acc
      }, {} as Record<string, any>),
      ...defaultValues
    }
  })

  const handleSubmit = async (data: any) => {
    try {
      await onSubmit(data)
      if (!defaultValues || Object.keys(defaultValues).length === 0) {
        form.reset()
      }
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  const renderField = (field: FormFieldConfig) => {
    return (
      <FormField
        key={field.name}
        control={form.control}
        name={field.name}
        render={({ field: formField }) => (
          <FormItem>
            <FormLabel>{field.label}</FormLabel>
            <FormControl>
              {(() => {
                switch (field.type) {
                  case 'textarea':
                    return (
                      <Textarea
                        placeholder={field.placeholder}
                        {...formField}
                      />
                    )
                  
                  case 'select':
                    return (
                      <Select
                        value={formField.value}
                        onValueChange={formField.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={field.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )
                  
                  case 'date':
                    return (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !formField.value && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formField.value ? format(formField.value, 'PPP') : <span>{field.placeholder}</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={formField.value}
                            onSelect={formField.onChange}
                          />
                        </PopoverContent>
                      </Popover>
                    )
                  
                  case 'multiselect':
                    return (
                      <div className="space-y-2">
                        {field.options?.map((option) => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={(formField.value || []).includes(option.value)}
                              onChange={(e) => {
                                const current = formField.value || []
                                if (e.target.checked) {
                                  formField.onChange([...current, option.value])
                                } else {
                                  formField.onChange(current.filter((v: string) => v !== option.value))
                                }
                              }}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    )
                  
                  default:
                    return (
                      <Input
                        type={field.type}
                        placeholder={field.placeholder}
                        {...formField}
                        value={formField.value || ''}
                      />
                    )
                }
              })()}
            </FormControl>
            {field.description && (
              <FormDescription>{field.description}</FormDescription>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={cn('space-y-4', className)}>
        {fields.map(renderField)}
        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Submitting...' : submitLabel}
        </Button>
      </form>
    </Form>
  )
}