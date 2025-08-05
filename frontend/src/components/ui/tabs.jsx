// src/components/ui/tabs.jsx
import * as React from "react"

const Tabs = ({ defaultValue, children, className }) => {
  const [activeTab, setActiveTab] = React.useState(defaultValue)

  return (
    <div className={className}>
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, { activeTab, setActiveTab })
        }
        return child
      })}
    </div>
  )
}

const TabsList = ({ children, className }) => {
  return (
    <div className={`flex space-x-2 border-b ${className}`}>
      {children}
    </div>
  )
}

const TabsTrigger = ({ value, activeTab, setActiveTab, children }) => {
  return (
    <button
      className={`px-4 py-2 ${
        activeTab === value
          ? "border-b-2 border-blue-500 text-blue-600"
          : "text-gray-600 hover:text-gray-900"
      }`}
      onClick={() => setActiveTab(value)}
    >
      {children}
    </button>
  )
}

const TabsContent = ({ value, activeTab, children }) => {
  if (activeTab !== value) return null
  return <div>{children}</div>
}

export { Tabs, TabsList, TabsTrigger, TabsContent }