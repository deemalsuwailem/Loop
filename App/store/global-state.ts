export type UserRole = 'STUDENT' | 'ORGANIZER' | 'EXTERNAL_ORGANIZER' | 'ADMIN' | null;

export const UserState = {
  role: null as UserRole,
  email: '',
  displayName: '',
  firstName: '',
  lastName: '',
  profileImage: '',
  interests: [] as string[],
  bio: 'Senior Event Coordinator at IAU',
  description: 'Passionate about creating engaging fitness and wellness events for students. With over 5 years of experience in campus management.',
  xAccount: '@iau_events',
  linkedIn: 'linkedin.com/in/iau-organizer',
};

export const setDisplayName = (name: string) => {
  UserState.displayName = name;
};

export const getDisplayName = (): string => UserState.displayName;

export const setProfileData = (data: {
  bio?: string;
  description?: string;
  xAccount?: string;
  linkedIn?: string;
  displayName?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImage?: string;
  interests?: string[];
}) => {
  if (data.bio !== undefined) UserState.bio = data.bio;
  if (data.description !== undefined) UserState.description = data.description;
  if (data.xAccount !== undefined) UserState.xAccount = data.xAccount;
  if (data.linkedIn !== undefined) UserState.linkedIn = data.linkedIn;
  if (data.displayName !== undefined) UserState.displayName = data.displayName;
  if (data.email !== undefined) UserState.email = data.email;
  if (data.firstName !== undefined) UserState.firstName = data.firstName;
  if (data.lastName !== undefined) UserState.lastName = data.lastName;
  if (data.profileImage !== undefined) UserState.profileImage = data.profileImage;
  if (data.interests !== undefined) UserState.interests = data.interests;
};

export const getProfileData = () => ({
  bio: UserState.bio,
  description: UserState.description,
  xAccount: UserState.xAccount,
  linkedIn: UserState.linkedIn,
  displayName: UserState.displayName,
  email: UserState.email,
  firstName: UserState.firstName,
  lastName: UserState.lastName,
  profileImage: UserState.profileImage,
  interests: UserState.interests,
});

export const detectRoleFromEmail = (email: string): UserRole => {
  const adminRegex = /^admin@iau\.edu\.sa$/;
  const studentRegex = /^[0-9]+@iau\.edu\.sa$/;
  const organizerRegex = /^.+@iau\.edu\.sa$/;
  const externalRegex = /^.+@gmail\.com$/;

  if (adminRegex.test(email)) return 'ADMIN';
  if (studentRegex.test(email)) return 'STUDENT';
  if (organizerRegex.test(email)) return 'ORGANIZER';
  if (externalRegex.test(email)) return 'EXTERNAL_ORGANIZER';
  return null;
};

export const setUserRole = (role: UserRole) => {
  UserState.role = role;
};

export const getUserRole = (): UserRole => UserState.role;

export const setUserEmail = (email: string) => {
  UserState.email = email;
};

export const getUserEmail = (): string => UserState.email;

export const setIsExternalUser = (value: boolean) => {
  UserState.role = value ? 'EXTERNAL_ORGANIZER' : 'STUDENT';
};

export const getIsExternalUser = (): boolean => {
  return UserState.role === 'EXTERNAL_ORGANIZER';
};

export const getIsAnyOrganizer = (): boolean => {
  return UserState.role === 'ORGANIZER' || UserState.role === 'EXTERNAL_ORGANIZER';
};
