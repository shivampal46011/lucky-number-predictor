'use client';
import { useCallback, useRef, useState } from 'react';
import { debounce } from 'lodash';
import { useRouter, useSearchParams } from 'next/navigation';

const SearchWithDebounce = () => {
  const router = useRouter();
  const baseurl = typeof window !== 'undefined' ? window.location.origin : process.env.BASE_URL;
  const searchParams = new URL(baseurl).searchParams;
  const nextSearchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(nextSearchParams.get('search') || '');

  const handleSearch = useCallback(
    (value: string) => {
      searchParams.set('search', value);
      router.replace(`?${searchParams.toString()}`);
    },
    [router, searchParams]
  );

  const debouncedHandleSearch = useRef(debounce(handleSearch, 600)).current;

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newSearchTerm = e.target.value;
      setSearchTerm(newSearchTerm);
      debouncedHandleSearch(newSearchTerm);
    },
    [debouncedHandleSearch]
  );

  return (
    <div>
      <label htmlFor="search-input" className="flex items-center px-2 border h-10 rounded-md">
        <img src="/static/icons/search.svg" alt="" />{' '}
        <input
          id="search-input"
          placeholder="Search"
          className="bg-transparent px-2 border-0 active:border-0 focus:border-0 focus:outline-none"
          value={searchTerm}
          onChange={handleInputChange}
        />
      </label>
    </div>
  );
};

export default SearchWithDebounce;