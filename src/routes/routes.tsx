import HomeScreen from "@/screens/Home/Home.screen";
import { InstallmentGroupScreen } from "@/screens/InstallmentGroup/InstallmentGroup.screen";
import { ProfileScreen } from "@/screens/Profile/Profile.screen";
import TransactionScreen from "@/screens/Transaction/Transaction.screen";
import { TransactionFormScreen } from "@/screens/TransactionForm/TransactionForm.screen";

export const APP_ROUTES = [
  {
    path: "/transaction/installments/:groupId",
    element: <InstallmentGroupScreen />
  },
  {
    path: "/transaction/installments/:groupId/edit",
    handle: "mobileNavigation",
    element: <TransactionFormScreen />
  },
  {
    path: "/",
    element: <HomeScreen />
  },
  {
    path: "/profile",
    element: <ProfileScreen />
  },
  {
    path: "/transaction",
    element: <TransactionScreen />
  },
  {
    path: "/transaction/new",
    handle: "mobileNavigation",
    element: <TransactionFormScreen />
  },
  {
    path: "/transaction/:id/edit",
    handle: "mobileNavigation",
    element: <TransactionFormScreen />
  }
];
