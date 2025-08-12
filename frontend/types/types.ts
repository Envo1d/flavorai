export interface AuthResponse {
	user: {
		username: string
		email: string
		id: string
	}
	token: string
}

export interface Profile {
	id: string
	username: string
	email: string
}

export interface Recipe {
	id: string
	title: string
	description?: string
	rating: number
}

export interface RecipeDetails extends Recipe {
	imageUrl: string
	cuisine: string
	prepTimeMin: number
	servings: number
	createdAt: string
	updatedAt: string
	author: {
		id: string
		username: string
	}
	ingredients: {
		id: string
		name: string
		quantity: string
	}[]
	steps: {
		id: string
		order: number
		text: string
	}[]
	notes: {
		id: string
		content: string
		createdAt: string
		updatedAt: string
	}[]
	averageRating: number
	userRating: number
}
