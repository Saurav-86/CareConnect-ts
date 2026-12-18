export function profileDto(profile: {
  id: string;
  panNumber: string;
  dateOfBirth: Date;
  suspended: boolean;
  ratingAvg: unknown;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: profile.id,
    panNumber: profile.panNumber,
    dateOfBirth: profile.dateOfBirth.toISOString().slice(0, 10),
    suspended: profile.suspended,
    ratingAvg: profile.ratingAvg === null ? null : String(profile.ratingAvg),
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
  };
}
