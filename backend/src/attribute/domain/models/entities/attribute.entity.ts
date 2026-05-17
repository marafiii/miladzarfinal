export type FilterType = 'MULTI_SELECT' | 'SINGLE_SELECT' | 'RANGE' | 'BOOLEAN' | 'COLOR_SWATCH' | 'SIZE_SELECT';
export type InputType  = 'CHECKBOX' | 'RADIO' | 'RANGE_SLIDER' | 'COLOR_PICKER' | 'TOGGLE' | 'SELECT';

export class AttributeValueEntity {
  constructor(
    public readonly id: string,
    public readonly attributeId: string,
    public readonly value: string,
    public readonly label: string,
    public readonly slug: string,
    public readonly colorHex: string | null,
    public readonly numericVal: number | null,
    public readonly sortOrder: number,
    public readonly isActive: boolean,
  ) {}
}

export class AttributeEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly slug: string,
    public readonly displayName: string,
    public readonly unit: string | null,
    public readonly filterType: FilterType,
    public readonly inputType: InputType,
    public readonly isGlobal: boolean,
    public readonly isFiltrable: boolean,
    public readonly isRequired: boolean,
    public readonly sortOrder: number,
    public readonly isActive: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly values?: AttributeValueEntity[],
  ) {}
}
