import type { CategoryKind } from '../constants/categories'

export interface CategoryDto {
  id: string
  name: string
  kind: CategoryKind
}
