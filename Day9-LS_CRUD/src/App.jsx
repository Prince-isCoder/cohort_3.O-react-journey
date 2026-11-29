import { useState } from 'react'
import Form from './components/Form'
import Navbar from './components/Navbar'
import Usercard from './components/Usercard'

const App = () => {
  const [toggle, setToggle] = useState(true)
  const [users, setUsers] = useState(() => {
    return JSON.parse(localStorage.getItem("users")) || [];
  });
  const [updatedData, setUpdatedData] = useState(null)
  const deleteUser = (id) => {
    let filterUser = users.filter((val, index) => {
      return index !== id
    })
    console.log(filterUser)
    setUsers(filterUser)
    localStorage.setItem("users", JSON.stringify(filterUser))
  }
  return (
    <div className='p-3 h-screen bg-gray-900 flex flex-wrap flex-col gap-4'>
      <Navbar setToggle={setToggle} />
      {toggle ? (
        <div className='flex gap-3'>
          {users.map((elem, index) => {
            return <Usercard users={elem} setUpdatedData={setUpdatedData} setToggle={setToggle} key={index} ind={index} deleteUser={deleteUser}/>
          })}
        </div>
      ) : (
        <div className='flex h-[70%] justify-center items-center'>
          <Form updatedData={updatedData} setUsers={setUsers} setToggle={setToggle} users={users}/>
        </div>
      )}
    </div>
  )
}

export default App