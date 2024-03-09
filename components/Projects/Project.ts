export class Project {
	public constructor(
		public readonly client: any[],
		public readonly cover: any,
		public readonly date: string,
		public readonly gallery: any[],
		public readonly myTags: {label: string, value: string}[],
		public readonly order: number,
		public readonly slug: {current: string, _type: string},
		public readonly text: {cs: any[], en: any[]},
		public readonly title: {cs: string, en: string},
		public readonly web: any[],
		public readonly _createdAt: string,
		public readonly _id: string,
		public readonly _type: string,
		public readonly _updatedAt: string,
	) {}
}

