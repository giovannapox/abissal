// Inclinação do eixo (graus, em relação à órbita) e duração de uma volta em torno de si mesmo (horas).
// Acima de 90°, o astro gira "de cabeça para baixo": visto do mesmo lado que os outros, gira ao contrário.
export const ROTATION = [
  {
    id: 'mercurio',
    tilt: 0.03,
    hours: 1407.6,
    note: 'Eixo praticamente reto: Mercúrio não tem estações por inclinação.',
  },
  {
    id: 'venus',
    tilt: 177.4,
    hours: 5832.5,
    note: 'Quase de cabeça para baixo: gira ao contrário, e o Sol nasce no oeste.',
  },
  {
    id: 'terra',
    tilt: 23.4,
    hours: 23.93,
    note: 'É essa inclinação que cria as estações: ora o hemisfério sul recebe mais sol, ora o norte.',
  },
  {
    id: 'marte',
    tilt: 25.2,
    hours: 24.62,
    note: 'Inclinação e dia parecidos com os da Terra: Marte também tem estações, só que duas vezes mais longas.',
  },
  {
    id: 'jupiter',
    tilt: 3.1,
    hours: 9.93,
    note: 'Quase reto e o mais rápido de todos: um dia em menos de 10 horas.',
  },
  {
    id: 'saturno',
    tilt: 26.7,
    hours: 10.66,
    note: 'Os anéis ficam no plano do equador e acompanham a inclinação do planeta.',
  },
  {
    id: 'urano',
    tilt: 97.8,
    hours: 17.24,
    note: 'Gira deitado, como uma bola rolando. Cada polo passa 42 anos de dia e 42 de noite.',
  },
  {
    id: 'netuno',
    tilt: 28.3,
    hours: 16.11,
    note: 'Inclinação parecida com a da Terra, mas cada estação dura uns 40 anos.',
  },
  {
    id: 'plutao',
    tilt: 122.5,
    hours: 153.3,
    note: 'Também gira de lado e ao contrário, e Caronte acompanha a rotação dele.',
  },
]
