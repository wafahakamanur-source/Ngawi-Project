const API_URL = 'https://jsonplaceholder.typicode.com/posts'

async function request(url, options) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Please try again.`)
  }

  return response.status === 204 ? null : response.json()
}

const clients = [
  'Northstar Studio',
  'Forma & Co.',
  'Goodwell',
  'June Homes',
  'Fieldwork',
  'Common Ground',
]

const categories = ['Brand identity', 'Web design', 'Product design', 'Marketing']
const statuses = ['In progress', 'Planning', 'Completed', 'In progress', 'On hold']

function futureDate(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

function fromPost(post, index) {
  const status = statuses[index % statuses.length]
  const progress = status === 'Completed'
    ? 100
    : status === 'On hold'
      ? 18
      : status === 'Planning'
        ? [10, 25, 34][index % 3]
        : [42, 68, 82][index % 3]

  return {
    id: String(post.id),
    apiId: post.id,
    name: post.title.replace(/\b\w/g, (letter) => letter.toUpperCase()),
    client: clients[(post.userId + index) % clients.length],
    category: categories[index % categories.length],
    status,
    dueDate: futureDate(8 + ((index * 7) % 70)),
    budget: 4200 + ((index * 1375) % 18000),
    description: post.body,
    progress,
    team: 2 + (index % 4),
  }
}

function toPost(project) {
  return {
    title: project.name,
    body: project.description,
    userId: 1,
  }
}

export async function fetchProjects() {
  const posts = await request(`${API_URL}?_limit=24`)
  return posts.map(fromPost)
}

export async function createProject(project) {
  const result = await request(API_URL, {
    method: 'POST',
    body: JSON.stringify(toPost(project)),
  })

  return {
    ...project,
    id: `local-${Date.now()}`,
    apiId: result.id,
    progress: project.status === 'Completed' ? 100 : 0,
    team: 2,
  }
}

export async function updateProject(project) {
  await request(`${API_URL}/${project.apiId ?? project.id}`, {
    method: 'PUT',
    body: JSON.stringify(toPost(project)),
  })

  return {
    ...project,
    progress: project.status === 'Completed'
      ? 100
      : project.progress === 100
        ? 82
        : project.progress,
  }
}

export async function deleteProject(project) {
  await request(`${API_URL}/${project.apiId ?? project.id}`, {
    method: 'DELETE',
  })
}
