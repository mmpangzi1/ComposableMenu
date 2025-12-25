import React from 'react';
import { MyPageComponent  } from '../components';
import { registerAllComponents } from '../components';


registerAllComponents();



class MyPage extends React.Component {
  render() {
    return (
      <>
        {/* 设置状态栏为半透明，实现沉浸式效果 */}
        <MyPageComponent />
      </>
    );
  }
}


export default MyPage;

