import { createSlice } from '@reduxjs/toolkit';
import {type MapPlace, type MapRoute, type MapState, TravelMode} from '~/types/mapTypes';

// Initial State
const initialState: MapState = {
	plannedRoutes: [
		{
			id: 'route1',
			name: 'UBC Campus (route name)',
			description:
				'This is some description text added by the user. A route consists of arbitrarily many stops. Users can also customize the icon shown below for the stops. For descriptions longer than three lines, it will be truncated with ellipsis like this.',
			images: ['https://visit.ubc.ca/wp-content/uploads/2019/07/nitobe_3-1940x1216_2x-1024x642.jpg'],
			from: {
				name: 'Beaty Biodiversity Museum',
				googlePlaceId: null,
                address: null,
                location: null,
				level: 0,
				iconId: null,
			},
			stops: [
				{
					name: 'Rain or Shine Ice Cream',
					googlePlaceId: null,
                    address: null,
                    location: null,
					level: 1,
					iconId: null,
				},
				{
					name: 'Freshslice Pizza',
					googlePlaceId: null,
                    address: null,
                    location: null,
					level: 1,
					iconId: null,
				},
			],
			to: {
				name: 'Nitobe Memorial Garden',
				googlePlaceId: null,
                address: null,
                location: null,
				level: 0,
				iconId: null,
			},
			travelMode: TravelMode.Walking,
			tagIds: ['tag1', 'tag2', 'tag3'],
			itineraryItemId: null,
		},
	],
	savedPlaces: [
        {
            id: "99ee83b9-ad3e-4fd5-a01c-b63903b43b3c",
            googlePlaceId: "ChIJDzRjfrRyhlQR8SRHq2eOtwk",
            name: "Nitobe Memorial Garden",
            address: "1895 Lower Mall, Vancouver, BC V6T 1Z4, Canada",
            description: "Serene Japanese manicured park with water features plus traditional tea ceremonies at the teahouse.",
            location: {
                lat: 49.2663522,
                lng: -123.25966400000001
            },
            viewport: {
                south: 49.264982519708504,
                west: -123.2607602302915,
                north: 49.267680480291496,
                east: -123.2580622697085
            },
            images: [
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNRcn_-zE6CYkxypnqxVcTFQDKD0a_P5gn-hxaFbbom-DmxIXX3e3RXgwPUe_VnuGtKeVGbFtg00cU-EUggcH97akYJO7HzkoWn39JoYZifNPNoKIOuGpIwkU2gvhJu9iuOY60ybcxT0wWHE7Wym6XIlA8Ri2w_WcbO9G6STcH8uPrxkBJF9lilS7TaQw2m1K3Hsmf60y53gGXOPgtN6WwTc5HEUGCV-acej7szjYGWpFIUk7H_n35v1KriYzlrFfeBDAMsV1zq9smkCtZ4ndB6vBZjnBiYl2q2AHWE2raaqZXBovPP8Q9JYkuD-VyyQrrRNj9nAPqYHG_XXesi7Xd0JLX8rkMHpLqIDK3mjOdFoNTQ_iocDxf57o9pfAC0xb-3GJ3AsxrmP7l6YtydqfKGVQhUHMXleCwxnH3ycIu8/media?maxWidthPx=4032&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNT_02sQpjVZhVnxiFOOgCyIilN_d79KJOFpqqftW0k-M8_ua8zOOpxXrHwp9_824SHp1LT3fMyE2bqaJ8_4ZcMi6nCyxtMLfsvxoR1dnvLGpr3AXrrGoPT3SBMZkUyCW6wcGzvIdRDwf2MkXkZSKdHYat2gGp4WNWVMPiymwyxttDJdzZrn1QaYt78ueODFy4yVRDPbFLGIDuFo6u-NYd34FzixSQ3k1dRNo6_L8dFvNe_CLSozFr3jngPv1E5aBlHzs4_03iD7fsHSrUQwlJaHTiGecFh2BzcFhG9w9hsvp49du91nMFV47CI8VVdeKHcfdX_aqeUgJUqnMADvsnRd9N1RBo6_cfSLz_9HZp3pm4_MhZF7h8Y2D7lzEc2QCJldR1fewVmbGG4LD5r3jUw0xA5PijrM313lGp8/media?maxWidthPx=3024&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNS-_iZld4Os4LNvsDe4Bijq79HV5mPnrYhocI5APbD8JWvJbtveCKqxxFE6ZNeFjnvrkiqMicQiYdkUPnCMmmAPLCQXnZOXCty5dIakwExvgk0jZyhi3chhhpzizBd2H60US_N3zeO39OCiaxc881rMiDji5jRYcq2adz4EKbTBLcx-lMcFJ5-VqoetN37FjV8Lw9OrhqgDvs-iZhhW297UbnS77_hkFbLC0Q-F82UjItEO_dVZi-NbNlbtSOwTxkKseb733VooXBJrgcfDfGr1LGTxGCk8OmuJYgCmQQEYlkNfZhGlQItFTZ8wIqx-asab8xQIZLYk5WNcEN_oA8RNT2XOW1JRGy1XctCQjKB5SFs-aVVBGhPjVfiSydWOxDb0qexi6m-0XGZEQdyE-Xxll6hbwbKvIeD09hHvRtL6CtiW/media?maxWidthPx=3024&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNQRA_Jf29rpbOjQVBmS5nmCXRiScuPAwJR_fAKN3qyGQXXVmOriaJNR0quhAJaPvBNH8lxSRQyBDK_X9QxWpex3ZF07g6P2UijwJA-OwccbYUagtv36zBLpAPJmxpXnLCqdnzIYsmYjafK5MsxoArKouK1DhHNsrxMCxcwG3mvQW-pixSjf6FqylRQTcaQDRQQMtLESgd4fpbJVIOywBu1OHOy_qR-a-S1n7XsUk7Hif3BZk5lj9X3BMm12--5iPCxhmrJ4OHtn5fqOIvIbfSC2J70k5ux8gyNWmjyycCNtgRjbcm0vLGVHhAgAYjnmws9Aa_ZbYVDQUrM7STxIbRxw6xb5HvO6fkoTnl3G0ppko2-wOK9f1CDg8AaiB0YXVnG4eJoO28mDqMYDNOJa8tvtLXSz1QwIgI-pTXaBuWB8RZQP/media?maxWidthPx=3024&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNR6HVFG9Wzfb9tgqkdR9hvQRKSRtCdS__oacTRdSpyNRVfAUGkSlQoQ0kQ1LSnALFjTb7VEAcbkRgcT4IuiKd2kjCSudiu3s_G1WJAzw-6VrES_MVqMMAp4NN-ap8SKVGXc4fGsk_VXk5W3M7ztX7DZoGyRCnhU-RLh4XZ6P6WnZpGnJhkfD52SZKYtK03mbsfMBxAXJ-gwxYDujx4pYJlJUA4P8WEPkQsazmzYBSSP_ZRUmRwvL76HHj5s-TeruCnLCs0GNtja0zpO0-qKu3Z-w529_tOKt_0RzUVuF8ny4SEUJLBMHuiR9unm-kmxZImbyHdMZDnYqmyg261nNhqpFp7lSIyMJPYo_ECfTAt3zzKXrvT4LKb3UTHg2v3Gqdde3lsrk1U-4zg66svrSBAtzB0ja7Rj_t-Iu3XNU9NV6Q/media?maxWidthPx=4032&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNTNCa3cA-BUrMc0bDy6kUVLVnSQouQlRtO2x8zzxbJ6GjGjyImEwWPmneM0584dbnR6qRufwhRC3WM7ZmbGiC49GX_Ws44lzuNWOLPwGbVIqdPqEAhQprkB3XXX9MKQKgrjP3875-yVarr06RhNcAAslakJH6J4QY8Kqc88tRN7XZR-_7O9NvfzlfH43Qc37d0clqY6FWeMqndR6HQqJuuzQW3rMHM8kf3dBjmTEJCixdA1gW3NgRAU48wve7nio5vdUfHDGFtGbDB3SxE0YARY9Dnbl-P63MhH2NqQ-QotF6Oskyu01HQzv_jYBtdnVlEtmxvlikyy0qH7nAYHZ2hNxp8jS30APrSosk3lY_exYTnRcnYB2xANZiTed7OZKTHPMfwsHoOL2A_neVaT8sL5L6e6b5GNA3IKbwjnoDQQRoI/media?maxWidthPx=4800&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNTGhi5sWWZhnBVH3WkzWd2LNorhKvtG5QnPbfQhZJkj9zb8oR3_fIgjkvmFXiBTTIytKzWtc5DGp72z25x-FKR2g9FRUHpnCWIne_gb2yTgk6VtDK0uxZx9EwocUGkCxUvusenGLAVTF0l4BkVqDR5Gd7jO_fQqywqKGAjsenGSyQQQkXwmZPeEAVN71q3mrzRO0Chxs4KcZbXwLb1H1X-AyrI4L5SEVlNkd5nU8sp_l_KHDucaCN_179_GLfoDggbIs2UJQd9BcNxAJmcISd1Whr7QCR0BYiPH-Yo2xe5tmKO4DfaU0-igvAkU-OEx1_HPTEzZC7QQMD-QnPeC1f_XRcftjBjrCNehTgqVRs2pKphrU5E9CyzT6IHs6dT5cgnhFbK6JkiMqC84tWJLPWBody4jYo0DA41KyV5go82fEqD5/media?maxWidthPx=4032&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNSMoGmu840y9RdMiWbt5HG4-g2d948L6ZtPyZXiJfimev_tU3z2gtXB6GEeZQ1PUUr8Irzeqkxyau50GChh3ev2E8WyCAe4kY85Ky5Dp4sJYr2JFaoPWvBBMBvdF-JhHTbGjWOCibEh1_ca8tDkbb_ja3o772m-g52S6RQ2rWey5lD41xN_XwOKXp6Atpcz9fNx-rfbuls_0RaT-tODQdGfqCw4WJY99ddrCYgeS9BcOQfTGa8cDSOV9LnDlkbmSlTR9_bOOIPZ2OCycAQZ2kCev_4L1joMd2JfCYoq6wQkGNdPMJPso7BikYByQoDPiDk34adHXZoUknG3tdM-GF3x3Ygm09gV4f5rH7qhIJ8xmEdTdKpLq1-zagUoviZN4aTDS8Vc31lKlRmT-48FxZOpLzbVN9rhV1F21nMJmsE/media?maxWidthPx=3072&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNTZrwHibQZnxiX2s-c6FT5QEavwZv9mWDppzZntKmHNxCp3xc0JJBqyay6ZgdYsQbUtqvsMelpHaWqngzQO2W0ZquaXfYoiF6dj570R3YZ1US1Kf4r0HoY9ME33050Jka6gQ7Ch9aYVYcwIMAiW-qx7xZiQYSRZMz8tYyWnqCEtBZmcFBpRO5KaJcsQ4h6n_ziyh4V1i4_F4vXlBvWghgDyBOTFLfArs4p9O9TWw8G0akv18o88Z2d3d_13_O9hQm4WoFK6_6Tj28zl37YGHD_4YheYPPOAY1ToZmsxw685SyL9VzoPx9hQIzgrEmwamo7oQDO_YENXGtz2vWchjc8m4cLL4FaMJv25XhU9Sk8RpfRNxtY7eXlXNccjcQ8uGqG-LxKi82JxDWzUuUwefwskJcl686kkcOvWsM12hGKlsw/media?maxWidthPx=4800&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJDzRjfrRyhlQR8SRHq2eOtwk/photos/AXQCQNTbm9ZLIkwBvlHuYDrxmwe6_tSItTAVv0rBI64Qv05eP0RGtxV0UNs1g13gHs2NerKsD4Ju8NdwwGE9t2EJ6ZYBmgXlGhO4p60SFQPGV8ysxKplvYO_8lv6AUtc2yaz8fc4IeN11dDUx4qR1sTcTbAldDHt6P_a0k_PcQMYArktRkPPYtbUl1sfzJuwVr4vBZbS1laeLraVFd9XbpH33Fm2acS8ZUxVF4JbwTIkjLWxlJhXRMXBY6nWGVXZGU5gUfnh1TUxqOW80KsBEkH9OUxopmCQSAzSF9Gi2LWmA9hDnz_wr7c8eojOd9ekL2fJKjDbFlf3oe2gh2a2IACSOdFNiri1Z-0wWsNjgCKnS2c2jl6S1ORwRKsL-nBj8w-ONXr2yCQHxk_NvSmpTHGzL4yn-qM3HgGBiJo4pB89WPFIMw/media?maxWidthPx=4032&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
            ],
            customInfo: {},
            tagIds: []
        },
		{
			id: 'place1',
			googlePlaceId: '',
			name: 'Pacific Museum of Earth',
			address: '6339 Stores Rd, Vancouver, BC  V6T 1Z4',
            description: null,
            location: { lat: 49.262782620357235, lng: -123.25195940283261 },
            viewport: null,
			images: [
                'https://pme.ubc.ca/files/2025/02/UC2381_PME_Architectural_3-scaled.jpg',
                'https://pme.ubc.ca/files/2018/05/EOS-Museum-022-e1529622787857.jpg',
            ],
			tagIds: [],
			customInfo: {
				Phone: {
					value: '+1 (604) 822-6992',
					iconId: null,
				},
				Admission: {
					value: '$10.00 (Official)',
					iconId: null,
				},
			},
		},
        {
            id: "bfb023d5-f027-4c8f-ad57-031ed3dc594c",
            googlePlaceId: "ChIJx0vWJMpyhlQRYD0_Out-qAo",
            name: "ICICS/CS Building (ICCS)",
            address: "2366 Main Mall, Vancouver, BC V6T 1Z4, Canada",
            description: null,
            location: {
                lat: 49.2612672,
                lng: -123.24893130000001
            },
            viewport: {
                south: 49.2596064697085,
                west: -123.25060058029152,
                north: 49.2623044302915,
                east: -123.24790261970853
            },
            images: [
                "https://places.googleapis.com/v1/places/ChIJx0vWJMpyhlQRYD0_Out-qAo/photos/AXQCQNTQW5QYRXQmVeXbCTUPHBbzPN3of8Q9knUIhh2YytqpszOtDXbXcgmc4u5Kr5cX02OCEr1S07f7n5sc6tiY0D7R5Dgf44n_jwBWqFKWBMYRZLBEz3s7dk9mGz51ifWoW_hXQj23s7BjXrLqSen6t1hNNSje-i3szKxdpLI1bmFYlQIMNf_DlvcTBXR3__h8qFlscWsW9y_DGV-MgyZsIY56iiTOI6453x4JDsEiJq1_md8Y6ejV6gc4FFIeCtqhuaa72iTKRfa5Agj6XGqzYV4jrmhbbuA0pRp4jEJfwtKn0dFsTJBs9FfSIySJUMxKRjj9l3w4HE_3Su0bvJN-yKlbheUgFhZUVZU1f1NQc7HrHGcSPvs58_BAIRJ3azxzP7IFfRX9samUhl6lAWIjYWhrTFUcZRxY1Gxh6hBkSYjprkk/media?maxWidthPx=4032&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJx0vWJMpyhlQRYD0_Out-qAo/photos/AXQCQNRUfaYCbVVnA1xBbS1f25Np9C_8UAKkfbD59RzoOwIs_egy9OZ-igbzeJO2QVvNSh3ynTo4oTNLR5zMuFX0O5A8dZqrRlA849ulYk1nuiDbnxETmRj6P2SnTZ-MJm3zc88dK3ZZWaPaTSMxpeDXdqGUK811F_D6Ud6N-hCQQPwYdNdS3_mBDspQhp0jzY0uLZxu678Mzp1vqBggBLYbbe72SEDzddu1aKAE8LQt37oz6UVbfBZM17u-R71tA3zb4ieHflpb0qblgW6LEKnKn-DY0jqFJjwTXaCXiJUPg7bBkLRy8mxDDNF20gd8ZFCrkPdiNCMSZIIZffEJV8AY-Ml2N5x1Yi-UWo_k4IEX2ymZfVB-mSvrHFVhBqXFFbvobdTLShN0p3SbbG0yuS4PuO5E1WeqwUR51-M5VVHvH_JxECPg/media?maxWidthPx=3286&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJx0vWJMpyhlQRYD0_Out-qAo/photos/AXQCQNTvyMI5U-iAx1YwqhBtrDzmInEk6EytEw9ukEQ3VE_pTZ81uExzG5-JDpnoNTLZwta8sTjM8YchHQhH5PwIwJ7DwoFMBIC2nKyyma89oPK4bYdUCm9FzKG3huC2rIK2MeACy8N50Ijsah83Zd2LhQNYSpOKIQiWOBUigGxOyHWoA2xI1VEY1-F3QtJAZcL2HlKfFZNxEgs69uEGXVL84mh8DiYqYroLn3ZS7YyA763vNU3esw0Nj0dapwM_52QAgbAb7rXoVtOoM7u1sjXFQKb9qHcINVANNgFdAI6xE9-LR5AdP9DWX7stlydY1tnmxvMyIvPTvWs7m4cPskpMVcu3u64aJfwTY7e5pE9rMZeIhu2NQ6d_zRtnaEK0zlZIodVm1KPCwHiP75PFcrCjZJUIlZ3fvevxqPPcsmi5kLruRQ/media?maxWidthPx=4640&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJx0vWJMpyhlQRYD0_Out-qAo/photos/AXQCQNRmCHw9Ulk0bwk_AS3Kk6zYDdlC-QbSU-NncfGIj9DK_rdcrIRuXvDoh-ChNgJH5ch9bosu7pml7guQ6dpW65FuznX60oDXQXzSOzEvg-1-sgn2ew4bB9Utc4x1iJxuAQM6otvPHITIgMHrKM7_Qfa67PiEp9DjHKRMimrrg4t0e16lenv34KBgiHfzCvMt75UVm3tp4YRqc9W8MPUtM3QTGL7K6BCX6f-XIF5zLSgkUzIXZWLjLeRYZJ44mDWjV_C2uOUo_VVnXbRaIqd713noNtua9SeS120QJzCB1IMB5c_vz7g4TRYVyhksaMhYtvjoaZnSpHqDmjHKqvqRbww5efmNJkSOAwiTKgv1zRNqOLa43I0TnRn_Kq6WymYR4Uw7AmJsTFGdM9AUBwasKKR738vu7ICkF0UMse8Jo147jg/media?maxWidthPx=4032&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",
                "https://places.googleapis.com/v1/places/ChIJx0vWJMpyhlQRYD0_Out-qAo/photos/AXQCQNQ76jlWvZxrWkYYq1a5mQKOnXJzW44SIBucgpknHkk9FuPZGEAFMltnMLCXq-hgowmxB27BZYDSG0xu_VqUYSIoF3vUQkEWkkAGT-9DCnwhs_F_CkM4X-j0XbdxLsdSoBrBEsccklN3jFSY25Vohl9thAs_VZqFG3pINoLG-M52lY1XYPeujmIhaQC67AuWEoQSeq7pjQDz-nCmdPxW_Xs_mSWGLLcl6TN4bL9x4s2sgqKPeH5jNjzD9AG0raWWhQ4cIzSRrFCWjzZE8g09A8P6CAd1S605Q3KGASkElJzH-oJi1gB-xPpvZmItzOv08gPu0swAqHB5TOiC9ABgjamb7bokKlZoF3ayDuRiIsINLMm2fAIG7mBDCvbhpTEjt84dlHEMf4SyPZDz_H1Of2YAqAT5OiFLP6-j7YOErbsuCQ/media?maxWidthPx=1920&key=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0",

            ],
            customInfo: {},
            tagIds: []
        },
		{
			id: 'place2',
			googlePlaceId: '',
			name: 'UBC Rose Garden',
			address: '6301 Crescent Rd, Vancouver, BC  V6T 1Z2',
            description: null,
            location: { lat: 49.26950158167144, lng: -123.25647108039287 },
            viewport: null,
			images: ['https://lh3.googleusercontent.com/gps-cs-s/AC9h4noPeqlZ56lWct8L6EO0Ad-e3x3v9G66fpomGYstNJ0EzM33S4kAn8HBTTi3hGT2a1m6CznqzEJbUpH2EJOSKHBuFEsS7kMq-5q2XRizVqJ2ytgyr-d6XRwgKko0xtaIGYBdfSbT1w=s1360-w1360-h1020'],
			tagIds: ['tag1', 'tag3'],
			customInfo: {
				Phone: {
					value: '+1 (604) 822-6000',
					iconId: null,
				},
				Accessibility: {
					value: 'Dogs Allowed',
					iconId: null,
				},
			},
		},
	],
	routeTags: [
		{
			id: 'tag1',
			name: 'Walk',
			color: '#e9c39e',
			iconId: null,
		},
		{
			id: 'tag2',
			name: 'Foodie',
			color: '#9ec6e9',
			iconId: null,
		},
		{
			id: 'tag3',
			name: 'Sight-seeing',
			color: '#d3d37b',
			iconId: null,
		},
	],
};

// Map slice
const mapSlice = createSlice({
	name: 'Map Reducer',
	initialState,
	reducers: {
        savePlace: (state, action) => {
            const place = action.payload as MapPlace;
            const placeIndex = state.savedPlaces.findIndex((savedPlace) => savedPlace.id === place.id);
            if (placeIndex > -1) {
                state.savedPlaces[placeIndex] = place;
            } else {
                state.savedPlaces.push(place);
            }
        },
        unsavePlace: (state, action) => {
            const place = action.payload as MapPlace;
            const placeIndex = state.savedPlaces.findIndex((savedPlace) => savedPlace.id === place.id);
            if (placeIndex > -1) {
                state.savedPlaces.splice(placeIndex, 1);
            }
        },
        updatePlace: (state, action) => {
            const place = action.payload as MapPlace;
            const placeIndex = state.savedPlaces.findIndex((savedPlace) => savedPlace.id === place.id);
            if (placeIndex > -1) {
                state.savedPlaces[placeIndex] = place;
            }
        },
		saveRoute: (state, action) => {
            const route: MapRoute = action.payload;
            const routeIndex = state.plannedRoutes.findIndex((plannedRoute) => plannedRoute.id === route.id);
            if (routeIndex > -1) {
                state.plannedRoutes[routeIndex] = route;
            } else {
                state.plannedRoutes.push(route);
            }
		},
	},
});

// 4) Export actions and reducer
export const { savePlace, unsavePlace, updatePlace, saveRoute } = mapSlice.actions;

export default mapSlice.reducer;
