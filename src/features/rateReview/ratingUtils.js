//Feature: rate and review · owner 2413042
// calculates average rating and formats star display

export function calculateAverageRating(ratings) {
    if (!ratings || ratings.length === 0) return 0
    const sum = ratings.reduce((acc, r) => acc + r, 0)
    return Number((sum / ratings.length).toFixed(1))
}

export function formatStars(rating) {
    const full = Math.floor(rating)
    const half = rating % 1 >= 0.5 ? '%' : ''
    const empty = 5 - full - (half ? 1 : 0)
    return '★'.repeat(full) + half + '☆'.repeat(empty)
}