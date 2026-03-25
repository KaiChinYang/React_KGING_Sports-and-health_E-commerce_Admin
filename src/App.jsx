import { RouterProvider } from 'react-router'
import { router } from './router'
import './assets/style.css'
import MessageToast from "./components/MessageToast";

function App() {

  return (
    <>
      <MessageToast />
      <RouterProvider router={router}></RouterProvider>
    </>
  );
}

export default App
