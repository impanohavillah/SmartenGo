import useAuth from "@/utils/useAuth";

function MainComponent() {
  const { signOut } = useAuth();
  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-blue-600 to-purple-700 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl text-center">
        <div className="w-16 h-16 bg-white rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
          <img
            src="https://ucarecdn.com/43c4bd53-53b3-4a13-a0bc-3a720325f2f6/-/format/auto/"
            alt="SmartenGo Logo"
            className="w-14 h-14 object-contain"
          />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">SmartenGo</h1>
        <p className="text-gray-600 mb-8">Are you sure you want to sign out?</p>

        <button
          onClick={handleSignOut}
          className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-3 text-base font-medium text-white transition-all hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg"
        >
          Sign Out
        </button>

        <a
          href="/"
          className="inline-block mt-4 text-blue-600 hover:text-blue-700 font-medium"
        >
          Cancel
        </a>
      </div>
    </div>
  );
}

export default MainComponent;
