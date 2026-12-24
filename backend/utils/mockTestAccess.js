// Admins manage every mock test; teachers manage only the tests they created.
export const canManageTest = (user, test) =>
  user.role === "admin" ||
  (user.role === "teacher" &&
    test.createdBy?.toString() === user._id.toString());

// Practice tests written by the AI assistant belong to one user.
export const isOwnPracticeTest = (user, test) =>
  Boolean(test.generatedFor) &&
  test.generatedFor.toString() === user._id.toString();

// Published tests are visible to everyone signed in, unless they were
// generated for one user. Drafts are visible only to those who manage them.
export const canViewTest = (user, test) => {
  if (canManageTest(user, test)) return true;
  if (test.generatedFor) return isOwnPracticeTest(user, test);

  return test.status === "Published";
};

// Database filter for list queries. Matches canViewTest, except that
// other users' practice tests are also kept out of the admin list.
export const visibleTestsFilter = (user) => {
  // null also matches tests created before the field existed.
  const notSomeoneElses = {
    $or: [{ generatedFor: null }, { generatedFor: user._id }],
  };

  if (user.role === "admin") return notSomeoneElses;

  if (user.role === "teacher") {
    return {
      $and: [
        notSomeoneElses,
        { $or: [{ status: "Published" }, { createdBy: user._id }] },
      ],
    };
  }

  return { status: "Published", ...notSomeoneElses };
};
