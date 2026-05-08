import { useState } from 'react'
import FacialExpression from './components/FacialExpression'
import MoodSongs from './components/MoodSongs'

const App = () => {

   const [songs, setSongs] = useState([    ])


  return (
    <div className="flex bg-gray-950">
      <FacialExpression setSongs={setSongs}/>
      <MoodSongs songs={songs} />
      
    </div>
  )
}

export default App