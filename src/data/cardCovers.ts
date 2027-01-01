export interface CardCover {
  id: string
  src: string
}

export const CARD_COVERS: CardCover[] = [
  { id: 'card-01', src: '/cards/card-01.jpg' },
  { id: 'card-02', src: '/cards/card-02.jpg' },
  { id: 'card-03', src: '/cards/card-03.jpg' },
  { id: 'card-04', src: '/cards/card-04.jpg' },
  { id: 'card-05', src: '/cards/card-05.jpg' },
  { id: 'card-06', src: '/cards/card-06.jpg' },
  { id: 'card-08', src: '/cards/card-08.jpg' },
  { id: 'card-09', src: '/cards/card-09.jpg' },
  { id: 'card-10', src: '/cards/card-10.jpg' },
  { id: 'card-11', src: '/cards/card-11.jpg' },
  { id: 'card-12', src: '/cards/card-12.jpg' },
  { id: 'card-13', src: '/cards/card-13.jpg' },
  { id: 'card-14', src: '/cards/card-14.jpg' },
  { id: 'card-15', src: '/cards/card-15.jpg' },
  { id: 'card-16', src: '/cards/card-16.jpg' },
  { id: 'card-17', src: '/cards/card-17.jpg' },
  { id: 'card-18', src: '/cards/card-18.jpg' },
  { id: 'card-19', src: '/cards/card-19.jpg' },
  { id: 'card-20', src: '/cards/card-20.jpg' },
  { id: 'card-21', src: '/cards/card-21.jpg' },
  { id: 'card-22', src: '/cards/card-22.jpg' },
  { id: 'card-23', src: '/cards/card-23.jpg' },
]

function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function assignPlayerCovers(playerCount: number): string[] {
  const result: string[] = []
  let bag: string[] = []

  for (let i = 0; i < playerCount; i++) {
    if (bag.length === 0) {
      bag = shuffle(CARD_COVERS.map((c) => c.src))
      // Avoid immediate duplicate at bag boundary
      if (result.length > 0 && bag[0] === result[result.length - 1] && bag.length > 1) {
        ;[bag[0], bag[1]] = [bag[1], bag[0]]
      }
    }
    result.push(bag.shift()!)
  }

  return result
}
