export type JsonPrimitive = string | number | boolean | null;

export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

export interface JsonObject {
	[key: string]: JsonValue;
}

export type JsonArray = JsonValue[];

// Generic metadata payload used in activity and notification models
export type Metadata = JsonObject;
