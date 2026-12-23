import { useState, useRef, useEffect } from 'react';

interface DropdownProps {
  label: string;
  options: string[];
  onSelect: (option: string) => void;
}

export function ForecastDropdown({ label, options, onSelect }: DropdownProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      } 
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
    },[]);
    const handleOptionClick = (option: string) => {
      onSelect(option);
      setIsOpen(false);
    };
    
    return (
      <div ref={dropdownRef} className="hourlyForecastDropdown">
        <button 
        type='button' 
        className="hourlyForcastDropdownButton"
        onClick={() => setIsOpen((prev) => !prev)}>
          {label}
        </button>

        {isOpen && (  
          <ul className="hourlyForcastDropdownMenu">
            {options.map((option) => (
              <li key={option}> 
                <button type="button" className="hourlyForcastDropdownOption" onClick={() => handleOptionClick(option)}>
                  {option}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }