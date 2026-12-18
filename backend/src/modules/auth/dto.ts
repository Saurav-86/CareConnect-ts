export function userSummary(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}
