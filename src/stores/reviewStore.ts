import { defineStore } from 'pinia'
import type { WeeklyReview } from '../types/review'
import { addItem, deleteItem, getList, STORAGE_KEYS, updateItem } from '../utils/storage'

export const useReviewStore = defineStore('review', {
  state: () => ({
    reviews: getList<WeeklyReview>(STORAGE_KEYS.weeklyReviews),
  }),
  actions: {
    addReview(review: WeeklyReview) {
      addItem(STORAGE_KEYS.weeklyReviews, review)
      this.reviews = getList<WeeklyReview>(STORAGE_KEYS.weeklyReviews)
    },
    updateReview(id: string, patch: Partial<WeeklyReview>) {
      updateItem<WeeklyReview>(STORAGE_KEYS.weeklyReviews, id, patch)
      this.reviews = getList<WeeklyReview>(STORAGE_KEYS.weeklyReviews)
    },
    deleteReview(id: string) {
      deleteItem<WeeklyReview>(STORAGE_KEYS.weeklyReviews, id)
      this.reviews = getList<WeeklyReview>(STORAGE_KEYS.weeklyReviews)
    },
  },
})
